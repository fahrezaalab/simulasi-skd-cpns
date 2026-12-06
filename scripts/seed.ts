/**
 * Seed bank soal, topik, pengaturan, dan paket awal. Aman dijalankan berulang (idempotent):
 * soal dikenali lewat seed_key sehingga tidak terduplikasi.
 * Pemakaian: npm run db:seed
 */
import { asc, eq } from "drizzle-orm";
import { parseMiniOverrides } from "../src/config/mini-config";
import { FULL_COMPOSITION, EXAM_LEVELS, MINI_KINDS, MINI_MINUTES, levelFromDifficulty, type ExamLevel } from "../src/config/levels";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/db/schema";
import { settingSeeds, subjectSeeds, topicSeeds } from "../src/db/seed/catalog";
import { tiuSeeds } from "../src/db/seed/tiu";
import { tkpSeeds } from "../src/db/seed/tkp";
import { twkSeeds } from "../src/db/seed/twk";
import { hotsTkpMaster } from "../src/db/seed/hots-tkp-master";
import { hotsTkpA } from "../src/db/seed/hots-tkp-a";
import { hotsTiu } from "../src/db/seed/hots-tiu";
import { hotsTwk } from "../src/db/seed/hots-twk";
import { levelPack1Tiu, levelPack1Tkp, levelPack1Twk } from "../src/db/seed/level-pack1";
import { skbPackageSeeds, skbQuestions, skbSubjectSeeds, topicName } from "../src/db/seed/skb-catalog";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {}
}

if (!process.env.DATABASE_URL) {
  console.error("✖ DATABASE_URL belum diisi di .env.local");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });
const L = ["A", "B", "C", "D", "E"] as const;

async function main() {
  await db.transaction(async (tx) => {
    // Subtes
    for (const s of subjectSeeds) {
      await tx
        .insert(schema.subjects)
        .values(s)
        .onConflictDoUpdate({ target: schema.subjects.code, set: { name: s.name, description: s.description, sortOrder: s.sortOrder } });
    }
    const subjects = await tx.select().from(schema.subjects);
    const subjectId = Object.fromEntries(subjects.map((s) => [s.code, s.id])) as Record<"TWK" | "TIU" | "TKP", string>;

    // Topik
    const topicId: Record<string, string> = {};
    for (const code of ["TWK", "TIU", "TKP"] as const) {
      for (const [i, t] of topicSeeds[code].entries()) {
        const [row] = await tx
          .insert(schema.topics)
          .values({ subjectId: subjectId[code], slug: t.slug, name: t.name, sortOrder: i + 1 })
          .onConflictDoUpdate({ target: [schema.topics.subjectId, schema.topics.slug], set: { name: t.name, sortOrder: i + 1 } })
          .returning();
        topicId[`${code}:${t.slug}`] = row.id;
      }
    }

    // Soal
    const all: { code: string; subject: "TWK" | "TIU" | "TKP"; topic: string; diff: "mudah" | "sedang" | "sulit"; q: string; explain: string; tips: string; opts: { body: string; weight: number; isCorrect: boolean; reason: string | null }[] }[] = [];

    for (const s of [...twkSeeds, ...levelPack1Twk, ...hotsTwk]) all.push({ code: s.code, subject: "TWK", topic: s.topic, diff: s.diff, q: s.q, explain: s.explain, tips: s.tips, opts: s.options.map((body, i) => ({ body, weight: i === s.key ? 5 : 0, isCorrect: i === s.key, reason: null })) });
    for (const s of [...tiuSeeds, ...levelPack1Tiu, ...hotsTiu]) all.push({ code: s.code, subject: "TIU", topic: s.topic, diff: s.diff, q: s.q, explain: s.explain, tips: s.tips, opts: s.options.map((body, i) => ({ body, weight: i === s.key ? 5 : 0, isCorrect: i === s.key, reason: null })) });
    for (const s of [...tkpSeeds, ...levelPack1Tkp, ...hotsTkpA, ...hotsTkpMaster]) all.push({ code: s.code, subject: "TKP", topic: s.topic, diff: s.diff, q: s.q, explain: s.explain, tips: s.tips, opts: s.options.map(([body, weight, reason]) => ({ body, weight, isCorrect: false, reason })) });

    const questionIds: Record<string, string> = {};
    for (const s of all) {
      const values = {
        seedKey: s.code,
        subjectId: subjectId[s.subject],
        topicId: topicId[`${s.subject}:${s.topic}`] ?? null,
        body: s.q,
        difficulty: s.diff,
        examLevel: levelFromDifficulty(s.diff),
        explanation: s.explain,
        tips: s.tips,
      };
      const [q] = await tx
        .insert(schema.questions)
        .values(values)
        .onConflictDoUpdate({ target: schema.questions.seedKey, set: values })
        .returning();
      questionIds[s.code] = q.id;

      for (const [i, o] of s.opts.entries()) {
        const v = { questionId: q.id, label: L[i], body: o.body, weight: o.weight, isCorrect: o.isCorrect, reason: o.reason };
        await tx
          .insert(schema.questionOptions)
          .values(v)
          .onConflictDoUpdate({ target: [schema.questionOptions.questionId, schema.questionOptions.label], set: v });
      }
    }

    // Pengaturan (tidak menimpa nilai yang sudah diubah admin)
    for (const s of settingSeeds) {
      await tx.insert(schema.systemSettings).values({ key: s.key, value: s.value, description: s.description }).onConflictDoNothing();
    }

    // Paket awal
    const subjectQuestionIds = (sub: "TWK" | "TIU" | "TKP") => all.filter((a) => a.subject === sub).map((a) => questionIds[a.code]);
    const packs = [
      { slug: "simulasi-skd-full", name: "Simulasi SKD Full Test", kind: "full" as const, description: "110 soal: 30 TWK, 35 TIU, 45 TKP.", duration: 100, ids: [...subjectQuestionIds("TWK"), ...subjectQuestionIds("TIU"), ...subjectQuestionIds("TKP")] },
      { slug: "latihan-twk", name: "Latihan TWK", kind: "twk" as const, description: "Latihan Tes Wawasan Kebangsaan.", duration: 30, ids: subjectQuestionIds("TWK") },
      { slug: "latihan-tiu", name: "Latihan TIU", kind: "tiu" as const, description: "Latihan Tes Intelegensia Umum.", duration: 35, ids: subjectQuestionIds("TIU") },
      { slug: "latihan-tkp", name: "Latihan TKP", kind: "tkp" as const, description: "Latihan Tes Karakteristik Pribadi.", duration: 45, ids: subjectQuestionIds("TKP") },
    ];
    for (const p of packs) {
      const [pkg] = await tx
        .insert(schema.examPackages)
        .values({ slug: p.slug, name: p.name, kind: p.kind, description: p.description, durationMinutes: p.duration })
        .onConflictDoNothing()
        .returning();
      const pkgId = pkg?.id ?? (await tx.select().from(schema.examPackages).where(eq(schema.examPackages.slug, p.slug)))[0].id;
      const existing = await tx.select().from(schema.examPackageQuestions).where(eq(schema.examPackageQuestions.packageId, pkgId));
      if (existing.length === 0) {
        await tx.insert(schema.examPackageQuestions).values(p.ids.map((questionId, i) => ({ packageId: pkgId, questionId, position: i + 1 })));
      }
    }

    // ===== SKB Pranata Komputer Ahli (kategori terpisah dari SKD) =====
    const skbSubjectId: Record<string, string> = {};
    for (const s of skbSubjectSeeds) {
      const [row] = await tx
        .insert(schema.subjects)
        .values({ ...s, categoryId: schema.SKB_CATEGORY_ID })
        .onConflictDoUpdate({ target: schema.subjects.code, set: { name: s.name, description: s.description, sortOrder: s.sortOrder, categoryId: schema.SKB_CATEGORY_ID } })
        .returning();
      skbSubjectId[s.code] = row.id;
    }
    const skbTopicId: Record<string, string> = {};
    const seenTopics = new Map<string, number>();
    for (const q of skbQuestions) {
      const key = `${q.group}:${q.topic}`;
      if (skbTopicId[key]) continue;
      const order = (seenTopics.get(q.group) ?? 0) + 1;
      seenTopics.set(q.group, order);
      const [row] = await tx
        .insert(schema.topics)
        .values({ subjectId: skbSubjectId[q.group], slug: q.topic, name: topicName(q.topic), sortOrder: order })
        .onConflictDoUpdate({ target: [schema.topics.subjectId, schema.topics.slug], set: { name: topicName(q.topic), sortOrder: order } })
        .returning();
      skbTopicId[key] = row.id;
    }
    const skbQuestionId: Record<string, string> = {};
    for (const s of skbQuestions) {
      const values = {
        seedKey: s.code,
        subjectId: skbSubjectId[s.group],
        topicId: skbTopicId[`${s.group}:${s.topic}`],
        body: s.q,
        difficulty: s.diff,
        examLevel: levelFromDifficulty(s.diff),
        explanation: s.explain,
        tips: null,
        applicationExample: s.application,
        reference: s.reference,
        level: s.level,
      };
      const [q] = await tx.insert(schema.questions).values(values).onConflictDoUpdate({ target: schema.questions.seedKey, set: values }).returning();
      skbQuestionId[s.code] = q.id;
      for (const [i, o] of s.options.entries()) {
        const v = { questionId: q.id, label: L[i], body: o.body, weight: o.isCorrect ? 5 : 0, isCorrect: o.isCorrect, reason: o.reason };
        await tx
          .insert(schema.questionOptions)
          .values(v)
          .onConflictDoUpdate({ target: [schema.questionOptions.questionId, schema.questionOptions.label], set: v });
      }
    }
    for (const p of skbPackageSeeds) {
      const [pkg] = await tx
        .insert(schema.examPackages)
        .values({ slug: p.slug, name: p.name, kind: p.kind, description: p.description, durationMinutes: p.duration, categoryId: schema.SKB_CATEGORY_ID })
        .onConflictDoNothing()
        .returning();
      const pkgId = pkg?.id ?? (await tx.select().from(schema.examPackages).where(eq(schema.examPackages.slug, p.slug)))[0].id;
      const existing = await tx.select().from(schema.examPackageQuestions).where(eq(schema.examPackageQuestions.packageId, pkgId));
      if (existing.length === 0) {
        await tx.insert(schema.examPackageQuestions).values(p.ids.map((code, i) => ({ packageId: pkgId, questionId: skbQuestionId[code], position: i + 1 })));
      }
    }

    // ===== Paket berlevel (Full Test per level) dan Mini Tryout =====
    // Dikelola sistem: daftar soal dibangun ulang dari kolam soal aktif pada level yang sama,
    // dan paket hanya aktif bila soal mencukupi komposisi. Admin tidak dapat mengaktifkannya sebelum cukup.
    const pool = await tx
      .select({ id: schema.questions.id, code: schema.subjects.code, level: schema.questions.examLevel })
      .from(schema.questions)
      .innerJoin(schema.subjects, eq(schema.subjects.id, schema.questions.subjectId))
      .where(eq(schema.questions.isActive, true))
      .orderBy(asc(schema.questions.seedKey), asc(schema.questions.createdAt));
    const poolOf = (level: ExamLevel, code: string) => pool.filter((q) => q.level === level && q.code === code).map((q) => q.id);
    const upsertPackage = async (v: typeof schema.examPackages.$inferInsert) => {
      const [row] = await tx
        .insert(schema.examPackages)
        .values(v)
        .onConflictDoUpdate({
          target: schema.examPackages.slug,
          set: { name: v.name, description: v.description, kind: v.kind, categoryId: v.categoryId, examLevel: v.examLevel, mode: v.mode, composition: v.composition, durationMinutes: v.durationMinutes, isActive: v.isActive },
        })
        .returning({ id: schema.examPackages.id });
      return row.id;
    };
    for (const exam of ["SKD", "SKB"] as const) {
      const comp = FULL_COMPOSITION[exam] as Record<string, number>;
      const categoryId = exam === "SKD" ? schema.SKD_CATEGORY_ID : schema.SKB_CATEGORY_ID;
      for (const level of EXAM_LEVELS) {
        const picked = Object.entries(comp).flatMap(([code, n]) => poolOf(level, code).slice(0, n));
        const ready = Object.entries(comp).every(([code, n]) => poolOf(level, code).length >= n);
        const pkgId = await upsertPackage({
          slug: `${exam.toLowerCase()}-full-${level}`,
          name: `${exam === "SKD" ? "Simulasi SKD" : "SKB Pranata Komputer Ahli"} Full Test ${level.toUpperCase()}`,
          description: `${exam === "SKD" ? "110 soal, 100 menit" : "80 soal, 90 menit"}. Hanya berisi soal level ${level.toUpperCase()}.`,
          kind: exam === "SKD" ? "full" : "skb_full",
          categoryId,
          examLevel: level,
          mode: "full",
          composition: comp,
          durationMinutes: exam === "SKD" ? 100 : 90,
          isActive: ready,
        });
        await tx.delete(schema.examPackageQuestions).where(eq(schema.examPackageQuestions.packageId, pkgId));
        if (picked.length) await tx.insert(schema.examPackageQuestions).values(picked.map((questionId, i) => ({ packageId: pkgId, questionId, position: i + 1 })));
      }
      const [miniRow] = await tx.select({ value: schema.systemSettings.value }).from(schema.systemSettings).where(eq(schema.systemSettings.key, "mini_config")).limit(1);
      const miniOv = parseMiniOverrides(miniRow?.value, MINI_KINDS);
      for (const mk0 of MINI_KINDS.filter((m) => m.exam === exam)) {
        const mini = miniOv[mk0.slug];
        const mk = { ...mk0, composition: mini?.composition ?? mk0.composition };
        const miniMinutes = mini?.minutes ?? MINI_MINUTES;
        const miniTotalQ = Object.values(mk.composition).reduce((a, b) => a + b, 0);
        for (const level of EXAM_LEVELS) {
          const ready = Object.entries(mk.composition).every(([code, n]) => poolOf(level, code).length >= n);
          await upsertPackage({
            slug: `mini-${mk.slug}-${level}`,
            name: `${mk.name} ${level.toUpperCase()}`,
            description: `${miniTotalQ} soal, ${miniMinutes} menit. Soal dipilih acak dari bank soal level yang sama.`,
            kind: exam === "SKD" ? "mini_skd" : "mini_skb",
            categoryId,
            examLevel: level,
            mode: "mini",
            composition: mk.composition,
            durationMinutes: miniMinutes,
            isActive: ready,
          });
        }
      }
    }

    // Mini Tryout campuran per kategori SKD (10 soal, 11 menit): soal dipilih acak dari semua level.
    for (const code of ["TWK", "TIU", "TKP"] as const) {
      const have = pool.filter((q) => q.code === code).length;
      await upsertPackage({
        slug: `mini-campuran-${code.toLowerCase()}`,
        name: `Mini Tryout ${code}`,
        description: `10 soal ${code}, 11 menit. Soal dipilih acak dari semua level (EASY, NORMAL, MASTER) setiap kali dimulai.`,
        kind: "lainnya",
        categoryId: schema.SKD_CATEGORY_ID,
        examLevel: null,
        mode: "mini",
        composition: { [code]: 10 },
        durationMinutes: 11,
        isActive: have >= 10,
      });
    }
  });

  const counts = await db
    .select({ code: schema.subjects.code, id: schema.subjects.id })
    .from(schema.subjects);
  for (const c of counts) {
    const rows = await db.select({ id: schema.questions.id }).from(schema.questions).where(eq(schema.questions.subjectId, c.id));
    console.log(`  ${c.code}: ${rows.length} soal`);
  }
  console.log("✔ Seed selesai.");
}

main()
  .catch((e) => {
    console.error("✖ Seed gagal:", e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
