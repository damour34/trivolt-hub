import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";

const TRAINING_TYPES = [
  { value: "INTERNSHIP", label: "Internship" },
  { value: "INDIVIDUAL_COURSE", label: "Individual short course" },
];

const DURATIONS = {
  INTERNSHIP: [
    { value: "1", label: "1 month" },
    { value: "2", label: "2 months" },
    { value: "other", label: "Other" },
  ],
  INDIVIDUAL_COURSE: [
    { value: "3", label: "3 months" },
    { value: "6", label: "6 months" },
    { value: "other", label: "Other" },
  ],
};

const initialForm = {
  trainingType: "INTERNSHIP",
  trackId: "",
  courseId: "",
  duration: "1",
  durationOther: "",
  fullName: "",
  email: "",
  phone: "",
  university: "",
  yearOfStudy: "",
  motivation: "",
};

export default function ApplicationForm() {
  const [searchParams] = useSearchParams();
  const [tracks, setTracks] = useState([]);
  const [tracksState, setTracksState] = useState("loading");
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ state: "idle", message: "" });

  // Load tracks and courses, then apply any choices coming from a link
  // (for example /apply?type=INDIVIDUAL_COURSE&track=2&course=5)
  useEffect(() => {
    let cancelled = false;

    api
      .getTracks()
      .then((data) => {
        if (cancelled) return;

        setTracks(data);
        setTracksState("ready");

        const typeParam = searchParams.get("type");
        const trackParam = Number(searchParams.get("track"));
        const courseParam = Number(searchParams.get("course"));
        const track = data.find((t) => t.id === trackParam) || data[0];

        setForm((prev) => {
          const next = { ...prev };

          // A link with a course always means an individual course
          if (DURATIONS[typeParam]) {
            next.trainingType = typeParam;
          } else if (courseParam) {
            next.trainingType = "INDIVIDUAL_COURSE";
          }

          next.duration = DURATIONS[next.trainingType][0].value;

          if (track) {
            next.trackId = String(track.id);

            if (
              next.trainingType === "INDIVIDUAL_COURSE" &&
              track.courses.some((c) => c.id === courseParam)
            ) {
              next.courseId = String(courseParam);
            }
          }

          return next;
        });
      })
      .catch(() => {
        if (!cancelled) setTracksState("error");
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isInternship = form.trainingType === "INTERNSHIP";
  const selectedTrack = tracks.find((t) => String(t.id) === form.trackId);
  const courses = selectedTrack ? selectedTrack.courses : [];

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => {
      const next = { ...prev, [name]: value };

      if (name === "trainingType") {
        next.duration = DURATIONS[value][0].value;
        next.durationOther = "";
        // Internships have no course
        if (value === "INTERNSHIP") next.courseId = "";
      }

      if (name === "trackId") {
        next.courseId = "";
      }

      if (name === "duration" && value !== "other") {
        next.durationOther = "";
      }

      return next;
    });

    if (status.state !== "idle" && status.state !== "submitting") {
      setStatus({ state: "idle", message: "" });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus({ state: "submitting", message: "" });

    try {
      await api.submitApplication({
        ...form,
        trackId: Number(form.trackId),
        courseId: !isInternship && form.courseId ? Number(form.courseId) : null,
      });

      setStatus({
        state: "success",
        message:
          "Your application has been submitted successfully. We'll be in touch soon.",
      });

      setForm({
        ...initialForm,
        trackId: tracks[0] ? String(tracks[0].id) : "",
      });
    } catch (err) {
      setStatus({
        state: "error",
        message:
          err?.message ||
          "Something went wrong while submitting your application. Please try again.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="application-form">
      {tracksState === "error" && (
        <div className="application-message error" role="alert">
          <strong>Could not load the form options</strong>
          <p>Please refresh the page or try again later.</p>
        </div>
      )}

      {/* TRAINING TYPE */}
      <label htmlFor="trainingType">
        Training option
        <select
          id="trainingType"
          name="trainingType"
          value={form.trainingType}
          onChange={handleChange}
          required
        >
          {TRAINING_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </label>

      {/* TRACK */}
      <label htmlFor="trackId">
        Track
        <select
          id="trackId"
          name="trackId"
          value={form.trackId}
          onChange={handleChange}
          disabled={tracksState !== "ready"}
          required
        >
          {tracksState === "loading" && <option value="">Loading...</option>}

          {tracks.map((track) => (
            <option key={track.id} value={track.id}>
              {track.name}
            </option>
          ))}
        </select>
      </label>

      {/* COURSE (individual short courses only) */}
      {!isInternship && (
        <label htmlFor="courseId">
          Course
          <span className="field-hint">
            {courses.length === 0 && tracksState === "ready"
              ? "Courses for this track will be announced soon"
              : "Choose the course you want to take"}
          </span>
          <select
            id="courseId"
            name="courseId"
            value={form.courseId}
            onChange={handleChange}
            disabled={courses.length === 0}
            required={courses.length > 0}
          >
            <option value="">
              {courses.length === 0 ? "No courses available yet" : "Select a course"}
            </option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </label>
      )}

      {/* DURATION */}
      <label htmlFor="duration">
        Duration
        <select
          id="duration"
          name="duration"
          value={form.duration}
          onChange={handleChange}
          required
        >
          {DURATIONS[form.trainingType].map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {form.duration === "other" && (
        <label htmlFor="durationOther">
          Preferred duration
          <input
            id="durationOther"
            type="text"
            name="durationOther"
            value={form.durationOther}
            onChange={handleChange}
            placeholder="e.g. 4 months, weekends only"
            maxLength={100}
            required
          />
        </label>
      )}

      {/* FULL NAME */}
      <label htmlFor="fullName">
        Full name
        <input
          id="fullName"
          type="text"
          name="fullName"
          value={form.fullName}
          onChange={handleChange}
          placeholder="Enter your full name"
          autoComplete="name"
          required
        />
      </label>

      {/* EMAIL */}
      <label htmlFor="email">
        Email address
        <input
          id="email"
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
      </label>

      {/* PHONE */}
      <label htmlFor="phone">
        Phone number
        <span className="field-hint">Yours or a parent/guardian's</span>
        <input
          id="phone"
          type="tel"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="+250 7XX XXX XXX"
          autoComplete="tel"
        />
      </label>

      {/* UNIVERSITY */}
      <label htmlFor="university">
        University / Institution
        <input
          id="university"
          type="text"
          name="university"
          value={form.university}
          onChange={handleChange}
          placeholder="Enter your university or institution"
          autoComplete="organization"
          required
        />
      </label>

      {/* YEAR OF STUDY */}
      <label htmlFor="yearOfStudy">
        Year of study
        <input
          id="yearOfStudy"
          type="text"
          name="yearOfStudy"
          value={form.yearOfStudy}
          onChange={handleChange}
          placeholder="e.g. Year 2"
          required
        />
      </label>

      {/* MOTIVATION */}
      <label htmlFor="motivation">
        Why do you want to join?
        <textarea
          id="motivation"
          name="motivation"
          rows={5}
          value={form.motivation}
          onChange={handleChange}
          placeholder="Tell us briefly about your interests, goals, or what you hope to learn..."
        />
      </label>

      <button
        type="submit"
        disabled={status.state === "submitting" || tracksState !== "ready"}
      >
        {status.state === "submitting"
          ? "Submitting application..."
          : "Submit application"}
      </button>

      {status.state === "success" && (
        <div className="application-message success" role="status">
          <strong>Application received</strong>
          <p>{status.message}</p>
        </div>
      )}

      {status.state === "error" && (
        <div className="application-message error" role="alert">
          <strong>Submission failed</strong>
          <p>{status.message}</p>
        </div>
      )}
    </form>
  );
}