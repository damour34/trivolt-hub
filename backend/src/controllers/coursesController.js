import prisma from "../config/prisma.js";

// Cleans and checks the fields sent when creating or editing a course
async function parseCourse(body = {}) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const trackId = Number(body.trackId);
  const sortOrder =
    body.sortOrder === undefined || body.sortOrder === "" ? 0 : Number(body.sortOrder);
  const active = body.active === undefined ? true : Boolean(body.active);

  if (title.length < 2 || title.length > 120) {
    return { error: "Course title must be between 2 and 120 characters." };
  }

  if (description.length > 1000) {
    return { error: "Description must be 1000 characters or fewer." };
  }

  if (!Number.isInteger(trackId) || trackId < 1) {
    return { error: "Please choose a track." };
  }

  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 1000) {
    return { error: "Sort order must be a whole number between 0 and 1000." };
  }

  const track = await prisma.track.findUnique({ where: { id: trackId } });
  if (!track) {
    return { error: "The chosen track does not exist." };
  }

  return { data: { title, description: description || null, trackId, sortOrder, active } };
}

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid course id." });
    return null;
  }
  return id;
}

// Admin: all courses, including hidden ones
export async function listAllCourses(req, res) {
  const courses = await prisma.course.findMany({
    orderBy: [{ trackId: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
    include: { track: { select: { id: true, name: true, slug: true } } },
  });

  res.json(courses);
}

export async function createCourse(req, res) {
  const { error, data } = await parseCourse(req.body);
  if (error) return res.status(400).json({ error });

  const course = await prisma.course.create({ data });
  res.status(201).json(course);
}

export async function updateCourse(req, res) {
  const id = parseId(req, res);
  if (id === null) return;

  const { error, data } = await parseCourse(req.body);
  if (error) return res.status(400).json({ error });

  try {
    const course = await prisma.course.update({ where: { id }, data });
    res.json(course);
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Course not found." });
    }
    throw err;
  }
}

export async function deleteCourse(req, res) {
  const id = parseId(req, res);
  if (id === null) return;

  try {
    // Applications that chose this course keep their track and just lose the course link
    await prisma.course.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Course not found." });
    }
    throw err;
  }
}