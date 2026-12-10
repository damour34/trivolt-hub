export const TRAINING_TYPES = ["INTERNSHIP", "INDIVIDUAL_COURSE"];

// Allowed durations (in months) for each training type; anything else uses "other"
export const DURATION_MONTHS = {
  INTERNSHIP: [1, 2],
  INDIVIDUAL_COURSE: [3, 6],
};

// Slugs of the three original tracks. Still accepted so the current form keeps working.
const LEGACY_TRACK_SLUGS = [
  "networking_internet_technology",
  "software_development",
  "computer_systems_architecture",
];

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[+()\-.\s\d]{6,30}$/;

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Returns { error } when something is wrong, or the cleaned values.
export function validateApplication(body = {}) {
  const fullName = clean(body.fullName);
  const email = clean(body.email).toLowerCase();
  const phone = clean(body.phone);
  const university = clean(body.university);
  const yearOfStudy = clean(body.yearOfStudy);
  const motivation = clean(body.motivation);

  if (fullName.length < 2 || fullName.length > 100) {
    return { error: "Full name must be between 2 and 100 characters." };
  }

  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { error: "Please enter a valid email address." };
  }

  if (phone && !PHONE_REGEX.test(phone)) {
    return { error: "Please enter a valid phone number." };
  }

  if (university.length < 2 || university.length > 150) {
    return { error: "University must be between 2 and 150 characters." };
  }

  if (yearOfStudy.length < 1 || yearOfStudy.length > 50) {
    return { error: "Year of study is required (max 50 characters)." };
  }

  if (motivation.length > 2000) {
    return { error: "Motivation must be 2000 characters or fewer." };
  }

  const trainingType = clean(body.trainingType) || "INTERNSHIP";
  if (!TRAINING_TYPES.includes(trainingType)) {
    return { error: "Please choose a valid training type." };
  }

  // Track: new form sends trackId, the old form sends a track slug
  const trackIdNumber = Number(body.trackId);
  const hasTrackId = Number.isInteger(trackIdNumber) && trackIdNumber > 0;
  const trackSlug = clean(body.track);

  if (!hasTrackId && !LEGACY_TRACK_SLUGS.includes(trackSlug)) {
    return { error: "Please choose a valid track." };
  }

  // Course is optional, but if sent it must be a valid id
  let courseId = null;
  if (body.courseId !== undefined && body.courseId !== null && body.courseId !== "") {
    courseId = Number(body.courseId);
    if (!Number.isInteger(courseId) || courseId < 1) {
      return { error: "Please choose a valid course." };
    }
  }

  // Duration (only required with the new form)
  let durationMonths = null;
  let durationOther = null;

  if (hasTrackId) {
    const duration = String(body.duration ?? "").trim();

    if (duration === "other") {
      durationOther = clean(body.durationOther);
      if (durationOther.length < 1 || durationOther.length > 100) {
        return { error: "Please describe the duration you prefer (max 100 characters)." };
      }
    } else {
      const months = Number(duration);
      if (!DURATION_MONTHS[trainingType].includes(months)) {
        return { error: "Please choose a valid duration." };
      }
      durationMonths = months;
    }
  }

  return {
    data: {
      fullName,
      email,
      phone: phone || null,
      university,
      yearOfStudy,
      motivation: motivation || null,
      trainingType,
      durationMonths,
      durationOther,
    },
    trackId: hasTrackId ? trackIdNumber : null,
    trackSlug: hasTrackId ? null : trackSlug,
    courseId,
  };
}