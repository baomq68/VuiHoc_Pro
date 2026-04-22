-- ============================================================
-- VuiHoc Pro — Migration 001: Add Media & Question Groups
-- Run this ENTIRE script in Supabase SQL Editor
-- ============================================================

-- Step 1: Add mediaUrl column
ALTER TABLE questions ADD COLUMN IF NOT EXISTS "mediaUrl" TEXT DEFAULT NULL;

-- Step 2: Add mediaType column
ALTER TABLE questions ADD COLUMN IF NOT EXISTS "mediaType" TEXT DEFAULT 'none';

-- Step 3: Add parentId (self-referencing FK, type TEXT to match id column)
ALTER TABLE questions ADD COLUMN IF NOT EXISTS "parentId" TEXT DEFAULT NULL;

-- Step 4: Add sortOrder for child ordering
ALTER TABLE questions ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER DEFAULT 0;

-- Step 5: Add FK constraint (skip if already exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'questions_parentId_fkey'
  ) THEN
    ALTER TABLE questions
      ADD CONSTRAINT "questions_parentId_fkey"
      FOREIGN KEY ("parentId") REFERENCES questions(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Step 6: Add CHECK constraint for mediaType (skip if already exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'questions_mediaType_check'
  ) THEN
    ALTER TABLE questions
      ADD CONSTRAINT "questions_mediaType_check"
      CHECK ("mediaType" IN ('none', 'image', 'audio', 'video'));
  END IF;
END $$;

-- Step 7: Create index for fast group lookups
CREATE INDEX IF NOT EXISTS idx_questions_parent_id ON questions("parentId");

-- Step 8: Migrate existing questionImage data into mediaUrl/mediaType
UPDATE questions
SET "mediaUrl" = "questionImage",
    "mediaType" = 'image'
WHERE "questionImage" IS NOT NULL
  AND "questionImage" != ''
  AND ("mediaUrl" IS NULL OR "mediaUrl" = '');

-- Done! Verify with:
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'questions' ORDER BY ordinal_position;
