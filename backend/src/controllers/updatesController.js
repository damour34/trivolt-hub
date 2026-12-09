import prisma from "../config/prisma.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/uploadToCloudinary.js";

// Keep the same response shape the frontend already expects (snake_case)
function formatUpdate(update) {
  return {
    id: update.id,
    title: update.title,
    body: update.body,
    type: update.type,
    created_at: update.createdAt,
    images: update.images.map((image) => ({
      id: image.id,
      image_url: image.imageUrl,
      created_at: image.createdAt,
    })),
  };
}

export async function listUpdates(req, res) {
  const updates = await prisma.update.findMany({
    orderBy: { createdAt: "desc" },
    include: { images: { orderBy: { createdAt: "asc" } } },
  });

  res.json(updates.map(formatUpdate));
}

export async function createUpdate(req, res) {
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const body = typeof req.body.body === "string" ? req.body.body.trim() : "";

  if (!title || !body) {
    return res.status(400).json({ error: "Title and description are required." });
  }

  if (title.length > 150) {
    return res.status(400).json({ error: "Title must be 150 characters or fewer." });
  }

  if (body.length > 5000) {
    return res.status(400).json({ error: "Description must be 5000 characters or fewer." });
  }

  const files = req.files || [];
  const type = files.length > 0 ? "PHOTO" : "TEXT";
  const uploadedUrls = [];

  try {
    // 1. Upload images to Cloudinary
    for (const file of files) {
      const result = await uploadToCloudinary(file.buffer);
      uploadedUrls.push(result.secure_url);
    }

    // 2. Save the update and its images together (one atomic operation)
    const created = await prisma.update.create({
      data: {
        title,
        body,
        type,
        images: {
          create: uploadedUrls.map((imageUrl) => ({ imageUrl })),
        },
      },
      include: { images: { orderBy: { createdAt: "asc" } } },
    });

    res.status(201).json(formatUpdate(created));
  } catch (err) {
    // Don't leave orphan images on Cloudinary if something failed
    await deleteFromCloudinary(uploadedUrls);
    throw err; // the global error handler sends the 500 response
  }
}

export async function deleteUpdate(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid update id." });
  }

  const existing = await prisma.update.findUnique({
    where: { id },
    include: { images: true },
  });

  if (!existing) {
    return res.status(404).json({ error: "Update not found." });
  }

  // The image rows are removed automatically (ON DELETE CASCADE in the database)
  await prisma.update.delete({ where: { id } });

  await deleteFromCloudinary(existing.images.map((image) => image.imageUrl));

  res.status(204).send();
}