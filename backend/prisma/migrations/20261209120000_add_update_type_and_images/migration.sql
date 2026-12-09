-- AlterTable
ALTER TABLE "updates" ADD COLUMN "type" TEXT NOT NULL DEFAULT 'TEXT';

-- CreateTable
CREATE TABLE "update_images" (
    "id" SERIAL NOT NULL,
    "update_id" INTEGER NOT NULL,
    "image_url" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "update_images_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_update_images_update_id" ON "update_images"("update_id");

-- AddForeignKey
ALTER TABLE "update_images" ADD CONSTRAINT "update_images_update_id_fkey" FOREIGN KEY ("update_id") REFERENCES "updates"("id") ON DELETE CASCADE ON UPDATE NO ACTION;