import { skbAna } from "./skb-ana";
import { skbDat } from "./skb-dat";
import { skbDb } from "./skb-db";
import { skbJar } from "./skb-jar";
import { skbKem } from "./skb-kem";
import { skbPem } from "./skb-pem";
import { skbEasyAna, skbEasyDat, skbEasyDb, skbEasyJar, skbEasyKem, skbEasyPem } from "./skb-level-easy";
import { skbMasterAna, skbMasterDat, skbMasterDb, skbMasterJar, skbMasterKem, skbMasterPem } from "./skb-level-master";
import { skbNormalAna, skbNormalDat, skbNormalDb, skbNormalJar, skbNormalKem, skbNormalPem } from "./skb-level-normal";
import { skbHotsAna, skbHotsDb, skbHotsJar, skbHotsKem, skbHotsPem } from "./hots-skb";
import type { SkbSeed } from "./skb-types";

export const skbQuestions: SkbSeed[] = [
  ...skbPem, ...skbDb, ...skbJar, ...skbKem, ...skbAna, ...skbDat,
  ...skbEasyPem, ...skbEasyDb, ...skbEasyJar, ...skbEasyKem, ...skbEasyAna, ...skbEasyDat,
  ...skbNormalPem, ...skbNormalDb, ...skbNormalJar, ...skbNormalKem, ...skbNormalAna, ...skbNormalDat,
  ...skbHotsPem, ...skbHotsDb, ...skbHotsJar, ...skbHotsKem, ...skbHotsAna,
  ...skbMasterPem, ...skbMasterDb, ...skbMasterJar, ...skbMasterKem, ...skbMasterAna, ...skbMasterDat,
];

export const skbSubjectSeeds = [
  { code: "PEM", name: "Pemrograman dan Pengembangan Aplikasi", sortOrder: 11, description: "Algoritma, OOP, web, API, SDLC, pengujian, dan version control." },
  { code: "DB", name: "Database dan Pengelolaan Data", sortOrder: 12, description: "SQL, normalisasi, indeks, transaksi, NoSQL, backup, dan data warehouse." },
  { code: "JAR", name: "Jaringan Komputer dan Infrastruktur TI", sortOrder: 13, description: "Model OSI/TCP-IP, subnetting, routing, server, virtualisasi, dan cloud." },
  { code: "KEM", name: "Keamanan Informasi dan Siber", sortOrder: 14, description: "Kriptografi, serangan web, IAM, risiko, insiden, dan standar keamanan." },
  { code: "ANA", name: "Analisis Sistem dan Tata Kelola TI", sortOrder: 15, description: "Analisis kebutuhan, pemodelan, ITIL, COBIT, SLA, dan audit." },
  { code: "DAT", name: "Data, Statistik, dan Teknologi Digital", sortOrder: 16, description: "Statistik, visualisasi, AI/ML, big data, SPBE, dan transformasi digital." },
] as const;

const NAMES: Record<string, string> = {
  "oop": "OOP",
  "rest-api": "REST API",
  "sdlc": "SDLC",
  "sql": "SQL",
  "nosql": "NoSQL",
  "indeks-optimasi": "Indeks dan optimasi",
  "transaksi-acid": "Transaksi dan ACID",
  "data-warehouse-etl": "Data warehouse dan ETL",
  "model-osi-tcpip": "Model OSI dan TCP/IP",
  "iam-autentikasi": "IAM dan autentikasi",
  "standar-sni-iso27001": "Standar SNI ISO 27001",
  "pemodelan-uml-dfd": "Pemodelan UML dan DFD",
  "perancangan-erd-basis-data": "Perancangan ERD dan basis data",
  "cobit": "COBIT",
  "itil-manajemen-layanan": "ITIL dan manajemen layanan",
  "sla-manajemen-proyek": "SLA dan manajemen proyek",
  "tata-kelola-tik": "Tata kelola TIK",
  "machine-learning-ai": "Machine learning dan AI",
  "big-data-bi": "Big data dan BI",
  "spbe-interoperabilitas": "SPBE dan interoperabilitas",
  "satu-data": "Satu Data Indonesia",
  "kriptografi": "Kriptografi",
};
export const topicName = (slug: string) => NAMES[slug] ?? slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

/** Topik kelompok E yang masuk latihan Analisis Sistem; sisanya Tata Kelola TI. */
export const ANALISIS_TOPICS = new Set(["analisis-kebutuhan", "pemodelan-uml-dfd", "perancangan-erd-basis-data", "uji-penerimaan", "sdlc-dokumentasi"]);

const by = (f: (q: SkbSeed) => boolean) => skbQuestions.filter(f).map((q) => q.code);
const group = (g: SkbSeed["group"]) => by((q) => q.group === g);

export const skbPackageSeeds = [
  { slug: "skb-pranata-komputer-full-test", name: "SKB Pranata Komputer Ahli: Full Test", kind: "skb_full" as const, description: "80 soal, 90 menit, enam kelompok kompetensi. Soal original bergaya HOTS, bukan soal ujian asli.", duration: 90, ids: by((q) => q.inFull) },
  { slug: "skb-latihan-pemrograman", name: "Latihan SKB: Pemrograman", kind: "skb_latihan" as const, description: "Pemrograman dan pengembangan aplikasi.", ids: group("PEM") },
  { slug: "skb-latihan-database", name: "Latihan SKB: Database", kind: "skb_latihan" as const, description: "Database dan pengelolaan data.", ids: group("DB") },
  { slug: "skb-latihan-jaringan", name: "Latihan SKB: Jaringan", kind: "skb_latihan" as const, description: "Jaringan dan infrastruktur TI.", ids: group("JAR") },
  { slug: "skb-latihan-keamanan-informasi", name: "Latihan SKB: Keamanan Informasi", kind: "skb_latihan" as const, description: "Keamanan informasi dan siber.", ids: group("KEM") },
  { slug: "skb-latihan-analisis-sistem", name: "Latihan SKB: Analisis Sistem", kind: "skb_latihan" as const, description: "Analisis kebutuhan, pemodelan, dan perancangan sistem.", ids: by((q) => q.group === "ANA" && ANALISIS_TOPICS.has(q.topic)) },
  { slug: "skb-latihan-tata-kelola-ti", name: "Latihan SKB: Tata Kelola TI", kind: "skb_latihan" as const, description: "ITIL, COBIT, SLA, manajemen risiko, dan audit TI.", ids: by((q) => q.group === "ANA" && !ANALISIS_TOPICS.has(q.topic)) },
  { slug: "skb-latihan-spbe-transformasi-digital", name: "Latihan SKB: SPBE dan Transformasi Digital", kind: "skb_latihan" as const, description: "Data, statistik, AI, SPBE, dan transformasi digital.", ids: group("DAT") },
].map((p) => ({ ...p, duration: p.duration ?? Math.max(10, Math.ceil(p.ids.length * 1.1)) }));
