
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_NAME = "TriVolt Hub";
const SITE_URL = "https://hub.trivojobs.rw";

const pages = {
  "/": {
    title: "TriVolt Hub | IT Training, Technology & Digital Services",
    description:
      "Explore IT training, professional development, technology solutions and digital services at TriVolt Hub.",
    index: true,
  },
  "/training": {
    title: "IT Training & Professional Development | TriVolt Hub",
    description:
      "Develop practical technology skills through IT training and professional development opportunities at TriVolt Hub.",
    index: true,
  },
  "/courses": {
    title: "IT Courses & Short Training Programs | TriVolt Hub",
    description:
      "Discover IT courses and practical short training programs designed to build technology skills and support career growth.",
    index: true,
  },
  "/services": {
    title: "IT & Digital Technology Services | TriVolt Hub",
    description:
      "Explore technology services and digital solutions from TriVolt Hub to support individuals, businesses and organizations.",
    index: true,
  },
  "/about": {
    title: "About TriVolt Hub | Technology, Training & Innovation",
    description:
      "Learn about TriVolt Hub, our work in technology, IT training and digital solutions, and our commitment to practical innovation.",
    index: true,
  },
  "/updates": {
    title: "Technology & Training Updates | TriVolt Hub",
    description:
      "Read the latest news, announcements and updates from TriVolt Hub about technology, training and opportunities.",
    index: true,
  },
  "/contact": {
    title: "Contact TriVolt Hub | Get in Touch",
    description:
      "Contact TriVolt Hub for questions about IT training, courses, technology services and other enquiries.",
    index: true,
  },
  "/apply": {
    title: "Apply for IT Training | TriVolt Hub",
    description:
      "Submit your application for IT training and short courses at TriVolt Hub.",
    index: true,
  },
  "/privacy": {
    title: "Privacy Policy | TriVolt Hub",
    description: "Read the TriVolt Hub privacy policy.",
    index: false,
  },
};

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(
    `meta[${attribute}="${key}"]`
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

export default function SeoManager() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, "") || "/";
    const page = pages[path];

    const metadata = page || {
      title: `Page Not Found | ${SITE_NAME}`,
      description: "The requested page could not be found.",
      index: false,
    };

    const canonicalUrl = `${SITE_URL}${path}`;

    document.title = metadata.title;

    setMeta("name", "description", metadata.description);

    setMeta(
      "name",
      "robots",
      metadata.index
        ? "index, follow, max-image-preview:large"
        : "noindex, nofollow"
    );

    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", SITE_NAME);
    setMeta("property", "og:title", metadata.title);
    setMeta("property", "og:description", metadata.description);
    setMeta("property", "og:url", canonicalUrl);

    setMeta("name", "twitter:card", "summary");
    setMeta("name", "twitter:title", metadata.title);
    setMeta("name", "twitter:description", metadata.description);

    let canonical = document.head.querySelector(
      'link[rel="canonical"]'
    );

    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }

    canonical.href = canonicalUrl;

    if (path.startsWith("/admin")) {
      setMeta("name", "robots", "noindex, nofollow");
      canonical.remove();
    }
  }, [location.pathname]);

  return null;
}
