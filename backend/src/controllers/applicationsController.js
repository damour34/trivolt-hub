import prisma from "../config/prisma.js";
import { validateApplication } from "../utils/validateApplication.js";

export async function submitApplication(req, res) {
  const { error, data } = validateApplication(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  const application = await prisma.application.create({
    data,
    select: { id: true, createdAt: true },
  });

  res.status(201).json({ id: application.id, submittedAt: application.createdAt });
}

export async function listApplications(req, res) {
  const applications = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Keep the same response shape the dashboard already expects (snake_case)
  res.json(
    applications.map((a) => ({
      id: a.id,
      full_name: a.fullName,
      email: a.email,
      phone: a.phone,
      university: a.university,
      year_of_study: a.yearOfStudy,
      track: a.track,
      motivation: a.motivation,
      created_at: a.createdAt,
    }))
  );
}