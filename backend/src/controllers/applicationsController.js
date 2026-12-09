import { query } from "../config/db.js";
import { validateApplication } from "../utils/validateApplication.js";

export async function submitApplication(req, res) {
  const { error, data } = validateApplication(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  const result = await query(
    `INSERT INTO applications (full_name, email, phone, university, year_of_study, track, motivation)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, created_at`,
    [
      data.fullName,
      data.email,
      data.phone,
      data.university,
      data.yearOfStudy,
      data.track,
      data.motivation,
    ]
  );

  res.status(201).json({ id: result.rows[0].id, submittedAt: result.rows[0].created_at });
}

export async function listApplications(req, res) {
  const result = await query(
    `SELECT id, full_name, email, phone, university, year_of_study, track, motivation, created_at
     FROM applications ORDER BY created_at DESC`
  );
  res.json(result.rows);
}