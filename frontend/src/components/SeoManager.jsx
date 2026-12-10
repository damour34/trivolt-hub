
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_NAME = "TriVolt Hub";
const SITE_URL = "https://hub.trivojobs.rw";

const pages = {
  "/": {
    title: "IT Training & Services in Rwanda | TriVolt Hub",
    description:
      "TriVolt Hub provides practical IT training, technology education and professional IT services in Rwanda. Explore software development, networking, cybersecurity and digital solutions.",
    index: true,
  },

  "/training": {
    title: "IT Training Programs & Internships in Rwanda | TriVolt Hub",
    description:
      "Explore IT training programs in Rwanda at TriVolt Hub. Choose software development, networking and internet technology, or computer systems training through internships and short courses.",
    index: true,
  },

  "/courses": {
    title: "IT Courses in Rwanda: Programming, Networking & Cybersecurity | TriVolt Hub",
    description:
      "Discover IT courses at TriVolt Hub covering programming, web development, databases, data analytics, cloud computing, cybersecurity and digital skills.",
    index: true,
  },

  "/services": {
    title: "IT Services in Rwanda: Support, Networks & Web Development | TriVolt Hub",
    description:
      "Get IT support, network installation and troubleshooting, custom software and web development, and professional IT consulting from TriVolt Hub.",
    index: true,
  },

  "/about": {
    title: "About TriVolt Hub | IT Training & Technology Solutions in Rwanda",
    description:
      "Learn about TriVolt Hub, a Rwanda-based technology and IT training company focused on practical digital skills, professional development and technology solutions.",
    index: true,
  },

  "/updates": {
    title: "Technology News, Training & Updates | TriVolt Hub",
    description:
      "Explore the latest TriVolt Hub announcements, IT training opportunities, technology news and company updates.",
    index: true,
  },

  "/contact": {
    title: "Contact TriVolt Hub | IT Training & Services in Rwanda",
    description:
      "Contact TriVolt Hub about IT training, internships, courses, technical support, network solutions and software development services.",
    index: true,
  },

  "/apply": {
    title: "Apply for IT Training or an Internship | TriVolt Hub",
    description:
      "Apply for an IT internship or individual short course at TriVolt Hub. Explore practical training in software development, networking and computer systems.",
    index: true,
  },

  "/privacy": {
    title: "Privacy Policy | TriVolt Hub",
    description: "Read the privacy policy of TriVolt Hub.",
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

function updateStructuredData(enabled) {
  const scriptId = "trivolt-structured-data";
  let script = document.getElementById(scriptId);

  if (!enabled) {
    script?.remove();
    return;
  }

  if (!script) {
    script = document.createElement("script");
    script.id = scriptId;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description:
          "TriVolt Hub provides practical IT training, technology education and professional IT services in Rwanda.",
        areaServed: {
          "@type": "Country",
          name: "Rwanda",
        },
        knowsAbout: [
          "Software development",
          "Web development",
          "Networking",
          "Cybersecurity",
          "Computer systems",
          "IT support",
          "Data analytics",
          "Cloud computing",
          "Technology education",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description:
          "Explore IT training programs, courses and professional technology services from TriVolt Hub in Rwanda.",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        inLanguage: "en",
      },
    ],
  };

  script.textContent = JSON.stringify(structuredData);
}

export default function SeoManager() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname.replace(/\/+$/, "") || "/";
    const isAdmin = path.startsWith("/admin");
    const page = pages[path];

    const metadata = isAdmin
      ? {
          title: `Admin | ${SITE_NAME}`,
          description: "TriVolt Hub administration.",
          index: false,
        }
      : page || {
          title: `Page Not Found | ${SITE_NAME}`,
          description: "The requested page could not be found.",
          index: false,
        };

    document.documentElement.lang = "en";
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

    setMeta("name", "twitter:title", metadata.title);
    setMeta("name", "twitter:description", metadata.description);

    const socialImage = `${SITE_URL}/og-image.png`;

    setMeta("property", "og:image", socialImage);
    setMeta("property", "og:image:width", "1200");
    setMeta("property", "og:image:height", "630");
    setMeta(
      "property",
      "og:image:alt",
      "TriVolt Hub - Building skills. Delivering technology."
    );

    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:image", socialImage);
    setMeta(
      "name",
      "twitter:image:alt",
      "TriVolt Hub - Building skills. Delivering technology."
    );

    let canonical = document.head.querySelector(
      'link[rel="canonical"]'
    );

    if (metadata.index) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }

      const canonicalUrl =
        path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;

      canonical.href = canonicalUrl;
      setMeta("property", "og:url", canonicalUrl);
    } else {
      canonical?.remove();
    }

    updateStructuredData(metadata.index);
  }, [location.pathname]);

  return null;
}
