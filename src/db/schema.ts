import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Skema database (Drizzle ORM).
 * Tabel users/sessions/accounts/verifications dipakai Better Auth.
 * Password disimpan sebagai hash (scrypt) di accounts.password, tidak pernah dalam teks asli.
 */

export const userRole = pgEnum("user_role", ["peserta", "admin"]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: userRole("role").notNull().default("peserta"),
  isActive: boolean("is_active").notNull().default(true),
  /** Setelah admin mereset password, pengguna wajib menggantinya saat masuk berikutnya. */
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  /** Peserta boleh menyembunyikan namanya dari leaderboard publik. */
  showOnLeaderboard: boolean("show_on_leaderboard").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)],
);

export const accounts = pgTable(
  "accounts",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("accounts_user_id_idx").on(t.userId)],
);

export const verifications = pgTable(
  "verifications",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("verifications_identifier_idx").on(t.identifier)],
);

export type User = typeof users.$inferSelect;

/* =====================================================================
 * Tahap 3: bank soal, paket ujian, sesi ujian, hasil, dan pengaturan
 * ===================================================================== */

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

/** TWK/TIU/TKP untuk SKD; PEM..DAT adalah kelompok kompetensi SKB Pranata Komputer Ahli. */
export const subjectCode = pgEnum("subject_code", ["TWK", "TIU", "TKP", "PEM", "DB", "JAR", "KEM", "ANA", "DAT"]);
export const difficulty = pgEnum("difficulty", ["mudah", "sedang", "sulit"]);
export const packageKind = pgEnum("package_kind", ["full", "twk", "tiu", "tkp", "tingkat_kesulitan", "lainnya", "skb_full", "skb_latihan", "mini_skd", "mini_skb"]);
/** Level ujian: EASY (pemula), NORMAL (menengah), MASTER (lanjutan). Terpisah dari `difficulty` lama. */
export const examLevel = pgEnum("exam_level", ["easy", "normal", "master"]);
/** Mode ujian: Full Test, latihan per kategori, atau Mini Tryout (10 soal dipilih otomatis saat dimulai). */
export const examMode = pgEnum("exam_mode", ["full", "latihan", "mini"]);
export const jobLevel = pgEnum("job_level", ["ahli_pertama", "ahli_muda", "ahli_madya", "ahli_utama"]);

/** Id tetap kategori bawaan agar migrasi dapat mengisi data lama sebagai SKD tanpa langkah manual. */
export const SKD_CATEGORY_ID = "00000000-0000-4000-8000-000000000001";
export const SKB_CATEGORY_ID = "00000000-0000-4000-8000-000000000002";

/**
 * Kategori ujian: SKD dan SKB. Pengaturan (durasi, jumlah soal, bobot nilai) disimpan per kategori
 * sehingga mengubah SKB tidak memengaruhi SKD.
 */
export const examCategories = pgTable("exam_categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  defaultDurationMinutes: smallint("default_duration_minutes").notNull(),
  defaultQuestionCount: smallint("default_question_count").notNull(),
  /** Aturan nilai: { correctPoint, wrongPoint, blankPoint }. SKD memakai bobot per pilihan (TKP 1-5). */
  scoring: jsonb("scoring").$type<{ correctPoint: number; wrongPoint: number; blankPoint: number }>().notNull(),
  isActive: boolean("is_active").notNull().default(true),
});
export const sessionStatus = pgEnum("session_status", ["berlangsung", "selesai", "waktu_habis"]);

/** Subtes SKD (TWK, TIU, TKP) dan kelompok kompetensi SKB; dibedakan oleh category_id. */
export const subjects = pgTable("subjects", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: subjectCode("code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  sortOrder: smallint("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  categoryId: uuid("category_id")
    .notNull()
    .default(SKD_CATEGORY_ID)
    .references(() => examCategories.id, { onDelete: "restrict" }),
});

/** Topik materi di dalam subtes (mis. Nasionalisme, Deret angka). */
export const topics = pgTable(
  "topics",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    sortOrder: smallint("sort_order").notNull().default(0),
  },
  (t) => [uniqueIndex("topics_subject_slug_uq").on(t.subjectId, t.slug)],
);

/** Gambar soal (mis. soal figural). Disimpan di database agar kompatibel dengan Vercel. */
export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  data: bytea("data").notNull(),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Kode unik untuk soal seed/impor agar seed dapat dijalankan ulang tanpa duplikat. */
    seedKey: text("seed_key").unique(),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "restrict" }),
    topicId: uuid("topic_id").references(() => topics.id, { onDelete: "set null" }),
    body: text("body").notNull(),
    imageId: uuid("image_id").references(() => media.id, { onDelete: "set null" }),
    difficulty: difficulty("difficulty").notNull().default("sedang"),
  /** Level ujian soal ini (EASY/NORMAL/MASTER). Paket level hanya mengambil soal berlevel sama. */
  examLevel: examLevel("exam_level").notNull().default("normal"),
    explanation: text("explanation"),
    tips: text("tips"),
    /** Khusus SKB: contoh penerapan di pekerjaan Pranata Komputer dan referensi materi. */
    applicationExample: text("application_example"),
    reference: text("reference"),
    level: jobLevel("level"),
    isActive: boolean("is_active").notNull().default(true),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("questions_subject_idx").on(t.subjectId), index("questions_topic_idx").on(t.topicId)],
);

/**
 * Pilihan jawaban A–E.
 * weight = poin jika dipilih: TWK/TIU benar = 5, salah = 0; TKP 1–5.
 * Kunci jawaban (is_correct/weight/reason) TIDAK BOLEH dikirim ke peserta selama ujian berlangsung.
 */
export const questionOptions = pgTable(
  "question_options",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    body: text("body").notNull(),
    weight: smallint("weight").notNull().default(0),
    isCorrect: boolean("is_correct").notNull().default(false),
    reason: text("reason"),
  },
  (t) => [
    uniqueIndex("question_options_q_label_uq").on(t.questionId, t.label),
    check("question_options_label_chk", sql`${t.label} in ('A','B','C','D','E')`),
    check("question_options_weight_chk", sql`${t.weight} between 0 and 5`),
  ],
);

export const examPackages = pgTable("exam_packages", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  kind: packageKind("kind").notNull().default("lainnya"),
  categoryId: uuid("category_id")
    .notNull()
    .default(SKD_CATEGORY_ID)
    .references(() => examCategories.id, { onDelete: "restrict" }),
  /** Jenjang jabatan (SKB); kosong = semua jenjang. */
  level: jobLevel("level"),
  difficulty: difficulty("difficulty"),
  durationMinutes: smallint("duration_minutes").notNull().default(100),
  /** Level yang dipakai paket; kosong untuk paket lama yang mencampur level. */
  examLevel: examLevel("exam_level"),
  mode: examMode("mode").notNull().default("full"),
  /** Mini Tryout: jumlah soal per kode subtes, mis. {"TWK":3,"TIU":3,"TKP":4}. Soal dipilih acak saat sesi dimulai. */
  composition: jsonb("composition").$type<Record<string, number>>(),
  shuffleQuestions: boolean("shuffle_questions").notNull().default(false),
  shuffleOptions: boolean("shuffle_options").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const examPackageQuestions = pgTable(
  "exam_package_questions",
  {
    packageId: uuid("package_id")
      .notNull()
      .references(() => examPackages.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    position: smallint("position").notNull(),
  },
  (t) => [uniqueIndex("exam_package_questions_uq").on(t.packageId, t.questionId), index("epq_package_pos_idx").on(t.packageId, t.position)],
);

export const examSessions = pgTable(
  "exam_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    packageId: uuid("package_id")
      .notNull()
      .references(() => examPackages.id, { onDelete: "restrict" }),
    status: sessionStatus("status").notNull().default("berlangsung"),
  /** Salinan level dan mode saat sesi dimulai; tidak berubah walau paket diedit. */
  examLevel: examLevel("exam_level"),
  examMode: examMode("exam_mode").notNull().default("full"),
    /** Urutan soal (array id) untuk sesi ini, tersimpan agar konsisten saat refresh. */
    questionOrder: jsonb("question_order").$type<string[]>().notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    /** Batas waktu ditentukan server: started_at + durasi paket. */
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [index("exam_sessions_user_idx").on(t.userId, t.status)],
);

export const examAnswers = pgTable(
  "exam_answers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => examSessions.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "restrict" }),
    optionId: uuid("option_id").references(() => questionOptions.id, { onDelete: "set null" }),
    isDoubtful: boolean("is_doubtful").notNull().default(false),
    answeredAt: timestamp("answered_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("exam_answers_session_question_uq").on(t.sessionId, t.questionId)],
);

export const examResults = pgTable(
  "exam_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .unique()
      .references(() => examSessions.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    packageId: uuid("package_id")
      .notNull()
      .references(() => examPackages.id, { onDelete: "restrict" }),
    scoreTwk: integer("score_twk").notNull().default(0),
    scoreTiu: integer("score_tiu").notNull().default(0),
    scoreTkp: integer("score_tkp").notNull().default(0),
    totalScore: integer("total_score").notNull().default(0),
    correctCount: smallint("correct_count").notNull().default(0),
    wrongCount: smallint("wrong_count").notNull().default(0),
    blankCount: smallint("blank_count").notNull().default(0),
    durationSeconds: integer("duration_seconds").notNull().default(0),
    isPassed: boolean("is_passed"),
    /** Nilai maksimum saat ujian selesai (tersimpan agar tidak berubah bila bobot diubah admin). */
    maxScore: integer("max_score"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("exam_results_user_idx").on(t.userId, t.createdAt)],
);

/** Pengaturan sistem (nama platform, durasi, passing grade, dst.) yang dapat diubah admin. */
export const systemSettings = pgTable("system_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  description: text("description"),
  updatedBy: text("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Question = typeof questions.$inferSelect;
export type QuestionOption = typeof questionOptions.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type Topic = typeof topics.$inferSelect;
