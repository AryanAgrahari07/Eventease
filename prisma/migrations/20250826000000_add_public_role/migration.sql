-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'PUBLIC';

-- Update default role for User model
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'PUBLIC';

-- Update existing users with EVENT_OWNER role to keep their role
-- This is a no-op migration as we're not changing existing users' roles
