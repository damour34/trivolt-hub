import { query, pool } from "../config/db.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/uploadToCloudinary.js";

export async function listUpdates(req, res) {
  try {
    const result = await query(`
      SELECT
        u.id,
        u.title,
        u.body,
        u.type,
        u.created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'id', ui.id,
              'image_url', ui.image_url,
              'created_at', ui.created_at
            )
            ORDER BY ui.created_at ASC
          ) FILTER (WHERE ui.id IS NOT NULL),
          '[]'
        ) AS images
      FROM updates u
      LEFT JOIN update_images ui
        ON ui.update_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("Error listing updates:", err);
    res.status(500).json({ error: "Failed to load updates." });
  }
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
  const client = await pool.connect();

  try {
    // 1. Upload images to Cloudinary
    for (const file of files) {
      const result = await uploadToCloudinary(file.buffer);
      uploadedUrls.push(result.secure_url);
    }

    // 2. Save the update and image URLs in PostgreSQL
    await client.query("BEGIN");

    const updateResult = await client.query(
      `INSERT INTO updates (title, body, type)
       VALUES ($1, $2, $3)
       RETURNING id, title, body, type, created_at`,
      [title, body, type]
    );

    const update = updateResult.rows[0];
    const images = [];

    for (const imageUrl of uploadedUrls) {
      const imageResult = await client.query(
        `INSERT INTO update_images (update_id, image_url)
         VALUES ($1, $2)
         RETURNING id, update_id, image_url, created_at`,
        [update.id, imageUrl]
      );

      images.push(imageResult.rows[0]);
    }

    await client.query("COMMIT");

    res.status(201).json({ ...update, images });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});

    // Don't leave orphan images on Cloudinary if saving failed
    await deleteFromCloudinary(uploadedUrls);

    console.error("Error creating update:", err);
    res.status(500).json({ error: "Failed to create update." });
  } finally {
    client.release();
  }
}

export async function deleteUpdate(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid update id." });
  }

  try {
    // Get the image URLs first, because the delete below removes those rows
    const images = await query(
      "SELECT image_url FROM update_images WHERE update_id = $1",
      [id]
    );

    const result = await query(
      "DELETE FROM updates WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Update not found." });
    }

    await deleteFromCloudinary(images.rows.map((row) => row.image_url));

    res.status(204).send();
  } catch (err) {
    console.error("Error deleting update:", err);
    res.status(500).json({ error: "Failed to delete update." });
  }
}