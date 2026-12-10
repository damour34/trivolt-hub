import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { api } from "../api/client.js";

const courseAreas = [
  "Programming & Development",
  "Data Skills & Analytics",
  "Cloud Computing",
  "Cybersecurity",
  "Digital Tools",
];

export default function Courses() {
  const [tracks, setTracks] = useState([]);
  const [state, setState] = useState("loading");
  const [searchParams, setSearchParams] = useSearchParams();

  const selected = searchParams.get("track") || "all";

  useEffect(() => {
    let cancelled = false;

    api
      .getTracks()
      .then((data) => {
        if (cancelled) return;
        setTracks(data);
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleTracks =
    selected === "all"
      ? tracks
      : tracks.filter((track) => track.slug === selected);

  function selectTrack(slug) {
    setSearchParams(slug === "all" ? {} : { track: slug });
  }

  return (
    <>
      <PageHero
        kicker="IT COURSES IN RWANDA"
        title="Find the right course for your technology goals."
      >
        Explore IT courses at TriVolt Hub across software development,
        networking, computer systems and other technology areas. Internships
        are offered by training track, while individual short courses focus
        on specific subjects.
      </PageHero>

      <section className="page-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">COURSE CATEGORIES</p>
            <h2>Explore what you can learn.</h2>
          </div>

          <p>
            Our learning areas cover practical digital and technical skills
            used in today's technology environment.
          </p>
        </div>

        <div className="area-grid">
          {courseAreas.map((area, index) => (
            <article className="area-card" key={area}>
              <span className="area-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{area}</h3>
            </article>
          ))}
        </div>

        <div className="section-heading">
          <div>
            <p className="section-kicker">AVAILABLE TRAINING</p>
            <h2>Browse courses by training track.</h2>
          </div>
          <p>
            Select a track to explore its available courses and internship
            opportunities.
          </p>
        </div>

        {state === "loading" && (
          <p className="page-status">Loading courses...</p>
        )}

        {state === "error" && (
          <p className="page-status">
            We could not load the courses right now. Please try again later.
          </p>
        )}

        {state === "ready" && (
          <>
            <div className="course-tabs">
              <button
                type="button"
                className={`course-tab ${selected === "all" ? "active" : ""}`}
                onClick={() => selectTrack("all")}
              >
                All tracks
              </button>

              {tracks.map((track) => (
                <button
                  type="button"
                  key={track.id}
                  className={`course-tab ${
                    selected === track.slug ? "active" : ""
                  }`}
                  onClick={() => selectTrack(track.slug)}
                >
                  {track.name}
                </button>
              ))}
            </div>

            {visibleTracks.map((track) => (
              <div className="track-block" key={track.id}>
                <h2>{track.name}</h2>

                {track.description && <p>{track.description}</p>}

                <p>
                  <Link
                    to={`/apply?type=INTERNSHIP&track=${track.id}`}
                    className="text-button"
                  >
                    Apply for an internship in this track
                  </Link>
                </p>

                {track.courses.length === 0 ? (
                  <div className="empty-note">
                    Short courses for this track will be announced soon.
                  </div>
                ) : (
                  <div className="course-grid">
                    {track.courses.map((course) => (
                      <article className="course-card" key={course.id}>
                        <h3>{course.title}</h3>

                        {course.description && <p>{course.description}</p>}

                        <Link
                          to={`/apply?type=INDIVIDUAL_COURSE&track=${track.id}&course=${course.id}`}
                          className="text-button"
                        >
                          Apply for this course
                        </Link>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </section>
    </>
  );
}