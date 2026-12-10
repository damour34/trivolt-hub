import prisma from "../config/prisma.js";
import { validateApplication } from "../utils/validateApplication.js";
import { notifyNewApplication } from "../utils/notifications.js";

const STATUSES = ["NEW", "CONTACTED", "ACCEPTED", "REJECTED"];

export async function submitApplication(req, res) {
  const { error, data, trackId, trackSlug, courseId: requestedCourseId } =
    validateApplication(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  const track = await prisma.track.findUnique({
    where: trackId ? { id: trackId } : { slug: trackSlug },
  });

  if (!track) {
    return res.status(400).json({ error: "Please choose a valid track." });
  }

  // Internships have no course: the applicant only chooses a track.
  // Individual short courses need a course whenever the track has any.
  let course = null;

  if (data.trainingType === "INDIVIDUAL_COURSE") {
    const activeCourses = await prisma.course.count({
      where: { trackId: track.id, active: true },
    });

    if (requestedCourseId) {
      course = await prisma.course.findFirst({
        where: { id: requestedCourseId, trackId: track.id, active: true },
      });

      if (!course) {
        return res
          .status(400)
          .json({ error: "The selected course is not available in this track." });
      }
    } else if (activeCourses > 0) {
      return res.status(400).json({ error: "Please choose a course." });
    }
  }

  const application = await prisma.application.create({
    data: { ...data, trackId: track.id, courseId: course ? course.id : null },
    select: { id: true, createdAt: true },
  });

  res.status(201).json({ id: application.id, submittedAt: application.createdAt });

  // Emails go out after the visitor already got their answer,
  // and a failure here can never break the request
  await notifyNewApplication({ data, track, course });
}

export async function listApplications(req, res) {
  const applications = await prisma.application.findMany({
    orderBy: { createdAt: "desc" },
    include: { trainingTrack: true, course: true },
  });

  // Same snake_case shape as before, plus the new fields
  res.json(
    applications.map((a) => ({
      id: a.id,
      full_name: a.fullName,
      email: a.email,
      phone: a.phone,
      university: a.university,
      year_of_study: a.yearOfStudy,
      track: a.trainingTrack.slug,
      track_name: a.trainingTrack.name,
      training_type: a.trainingType,
      course_id: a.courseId,
      course_title: a.course?.title ?? null,
      duration_months: a.durationMonths,
      duration_other: a.durationOther,
      status: a.status,
      motivation: a.motivation,
      created_at: a.createdAt,
    }))
  );
}

export async function updateApplicationStatus(req, res) {
  const id = Number(req.params.id);
  const status = req.body?.status;

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid application id." });
  }

  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }

  try {
    await prisma.application.update({ where: { id }, data: { status } });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Application not found." });
    }
    throw err;
  }

  res.json({ id, status });
} 