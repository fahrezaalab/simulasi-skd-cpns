CREATE TYPE "public"."job_level" AS ENUM('ahli_pertama', 'ahli_muda', 'ahli_madya', 'ahli_utama');--> statement-breakpoint
ALTER TYPE "public"."package_kind" ADD VALUE 'skb_full';--> statement-breakpoint
ALTER TYPE "public"."package_kind" ADD VALUE 'skb_latihan';--> statement-breakpoint
ALTER TYPE "public"."subject_code" ADD VALUE 'PEM';--> statement-breakpoint
ALTER TYPE "public"."subject_code" ADD VALUE 'DB';--> statement-breakpoint
ALTER TYPE "public"."subject_code" ADD VALUE 'JAR';--> statement-breakpoint
ALTER TYPE "public"."subject_code" ADD VALUE 'KEM';--> statement-breakpoint
ALTER TYPE "public"."subject_code" ADD VALUE 'ANA';--> statement-breakpoint
ALTER TYPE "public"."subject_code" ADD VALUE 'DAT';--> statement-breakpoint
CREATE TABLE "exam_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"default_duration_minutes" smallint NOT NULL,
	"default_question_count" smallint NOT NULL,
	"scoring" jsonb NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "exam_categories_code_unique" UNIQUE("code")
);
--> statement-breakpoint
INSERT INTO "exam_categories" ("id", "code", "name", "description", "default_duration_minutes", "default_question_count", "scoring") VALUES
	('00000000-0000-4000-8000-000000000001', 'SKD', 'Seleksi Kompetensi Dasar (SKD)', 'TWK, TIU, dan TKP', 100, 110, '{"correctPoint":5,"wrongPoint":0,"blankPoint":0}'),
	('00000000-0000-4000-8000-000000000002', 'SKB', 'Seleksi Kompetensi Bidang (SKB) Pranata Komputer Ahli', 'Kompetensi bidang jabatan Pranata Komputer Ahli', 90, 80, '{"correctPoint":5,"wrongPoint":0,"blankPoint":0}');--> statement-breakpoint
ALTER TABLE "exam_packages" ADD COLUMN "category_id" uuid DEFAULT '00000000-0000-4000-8000-000000000001' NOT NULL;--> statement-breakpoint
ALTER TABLE "exam_packages" ADD COLUMN "level" "job_level";--> statement-breakpoint
ALTER TABLE "exam_results" ADD COLUMN "max_score" integer;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "application_example" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "reference" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "level" "job_level";--> statement-breakpoint
ALTER TABLE "subjects" ADD COLUMN "category_id" uuid DEFAULT '00000000-0000-4000-8000-000000000001' NOT NULL;--> statement-breakpoint
ALTER TABLE "exam_packages" ADD CONSTRAINT "exam_packages_category_id_exam_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."exam_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_category_id_exam_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."exam_categories"("id") ON DELETE restrict ON UPDATE no action;