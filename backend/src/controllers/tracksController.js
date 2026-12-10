import prisma from "../config/prisma.js";

// Public: the three tracks, each with its active courses
export async function listTracks(req, res) {
  const tracks = await prisma.track.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      courses: {
        where: { active: true },
        orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
        select: { id: true, title: true, description: true, trackId: true },
      },
    },
  });

  res.json(
    tracks.map((t) => ({
      id: t.id,
      slug: t.slug,
      name: t.name,
      description: t.description,
      courses: t.courses,
    }))
  );
}