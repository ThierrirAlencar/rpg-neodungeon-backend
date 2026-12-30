-- CreateEnum
CREATE TYPE "rpg_system" AS ENUM ('DND', 'OP', 'FEM');

-- AlterTable
ALTER TABLE "tokens" ADD COLUMN     "token_related_system" "rpg_system" NOT NULL DEFAULT 'DND';
