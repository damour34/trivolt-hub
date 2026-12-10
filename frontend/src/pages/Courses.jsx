import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageHero from "../components/PageHero.jsx";
import { api } from "../api/client.js";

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
    selected === "all" ? tracks : tracks.filter((track) => track.slug === selected);

  function selectTrack(slug) {
    setSearchParams(slug === "all" ? {} : { track: slug });
  }

  return (
    <>
      <PageHero kicker="COURSES" title="Find your course.">
        Our courses are organized in three tracks. Choose a track, then pick the
        course you want to take.
      </PageHero>

      <section className="page-section">
        {state === "loading" && <p className="page-status">Loading courses...</p>}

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
                  className={`course-tab ${selected === track.slug ? "active" : ""}`}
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

                {track.courses.length === 0 ? (
                  <div className="empty-note">
                    Courses for this track will be announced soon.{" "}
                    <Link to={`/apply?track=${track.id}`}>
                      Apply for this track
                    </Link>{" "}
                    and we will contact you.
                  </div>
                ) : (
                  <div className="course-grid">
                    {track.courses.map((course) => (
                      <article className="course-card" key={course.id}>
                        <h3>{course.title}</h3>
                        {course.description && <p>{course.description}</p>}

                        <Link
                          to={`/apply?track=${track.id}&course=${course.id}`}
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