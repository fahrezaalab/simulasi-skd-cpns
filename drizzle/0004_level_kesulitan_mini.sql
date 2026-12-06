CREATE TYPE "public"."exam_level" AS ENUM('easy', 'normal', 'master');--> statement-breakpoint
CREATE TYPE "public"."exam_mode" AS ENUM('full', 'latihan', 'mini');--> statement-breakpoint
ALTER TYPE "public"."package_kind" ADD VALUE 'mini_skd';--> statement-breakpoint
ALTER TYPE "public"."package_kind" ADD VALUE 'mini_skb';--> statement-breakpoint
ALTER TABLE "exam_packages" ADD COLUMN "exam_level" "exam_level";--> statement-breakpoint
ALTER TABLE "exam_packages" ADD COLUMN "mode" "exam_mode" DEFAULT 'full' NOT NULL;--> statement-breakpoint
ALTER TABLE "exam_packages" ADD COLUMN "composition" jsonb;--> statement-breakpoint
ALTER TABLE "exam_sessions" ADD COLUMN "exam_level" "exam_level";--> statement-breakpoint
ALTER TABLE "exam_sessions" ADD COLUMN "exam_mode" "exam_mode" DEFAULT 'full' NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "exam_level" "exam_level" DEFAULT 'normal' NOT NULL;--> statement-breakpoint
-- Pemetaan soal lama: mudah -> EASY, sedang -> NORMAL, sulit -> MASTER (dapat diubah admin per soal).
UPDATE "questions" SET "exam_level" = CASE "difficulty" WHEN 'mudah' THEN 'easy'::"exam_level" WHEN 'sulit' THEN 'master'::"exam_level" ELSE 'normal'::"exam_level" END;--> statement-breakpoint
UPDATE "exam_packages" SET "mode" = 'latihan' WHERE "kind" IN ('twk', 'tiu', 'tkp', 'skb_latihan');--> statement-breakpoint
UPDATE "exam_sessions" s SET "exam_mode" = p."mode", "exam_level" = p."exam_level" FROM "exam_packages" p WHERE p."id" = s."package_id";
