export const VALID_TRACKS = [
  "networking_internet_technology",
  "software_development",
  "computer_systems_architecture",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+()\-.\s\d]{6,30}$/;

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Returns { error } when something is wrong, or { data } with cleaned values.
export function validateApplication(body = {}) {
  const fullName = clean(body.fullName);
  const email = clean(body.email).toLowerCase();
  const phone = clean(body.phone);
  const university = clean(body.university);
  const yearOfStudy = clean(body.yearOfStudy);
  const track = clean(body.track);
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

  if (!VALID_TRACKS.includes(track)) {
    return { error: "Please choose a valid internship track." };
  }

  if (motivation.length > 2000) {
    return { error: "Motivation must be 2000 characters or fewer." };
  }

  return {
    data: {
      fullName,
      email,
      phone: phone || null,
      university,
      yearOfStudy,
      track,
      motivation: motivation || null,
    },
  };
}