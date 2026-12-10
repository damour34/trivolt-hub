const TYPE_LABELS = {
  INTERNSHIP: "Internship",
  INDIVIDUAL_COURSE: "Individual short course",
};

// Everything a visitor typed is escaped before it goes into the HTML
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Subjects must stay on one line
function oneLine(value) {
  return String(value ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 150);
}

function durationText(data) {
  if (data.durationMonths) {
    return `${data.durationMonths} month${data.durationMonths > 1 ? "s" : ""}`;
  }
  if (data.durationOther) return data.durationOther;
  return "Not specified";
}

function adminUrl(tab) {
  const base = (process.env.FRONTEND_URL || "").replace(/\/+$/, "");
  return base ? `${base}/admin?tab=${tab}` : null;
}

function layout({ title, intro, rows, link, linkLabel }) {
  const rowsHtml = rows
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr>
          <td style="padding:8px 12px;color:#64748b;font-size:13px;width:140px;vertical-align:top;border-bottom:1px solid #e2e8f0">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;color:#0f172a;font-size:14px;white-space:pre-wrap;border-bottom:1px solid #e2e8f0">${escapeHtml(value)}</td>
        </tr>`
    )
    .join("");

  const linkHtml = link
    ? `<p style="margin:20px 0 0"><a href="${escapeHtml(link)}" style="color:#0891b2;font-size:14px">${escapeHtml(linkLabel)}</a></p>`
    : "";

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden">
      <div style="background:#080a0f;padding:18px 24px;color:#ffffff;font-weight:800;letter-spacing:1px">
        TRIVOLT<span style="color:#22d3ee">HUB</span>
      </div>
      <div style="padding:24px">
        <h1 style="margin:0 0 12px;font-size:20px;color:#0f172a">${escapeHtml(title)}</h1>
        <p style="margin:0 0 20px;color:#334155;font-size:14px;line-height:1.6">${escapeHtml(intro)}</p>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0">${rowsHtml}</table>
        ${linkHtml}
      </div>
    </div>
  </body>
</html>`;
}

function plainText({ title, intro, rows, link, linkLabel }) {
  const lines = rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
  return [title, "", intro, "", ...lines, ...(link ? ["", `${linkLabel}: ${link}`] : [])].join("\n");
}

function applicationRows(data, track, course) {
  return [
    ["Option", TYPE_LABELS[data.trainingType] || data.trainingType],
    ["Track", track.name],
    ["Course", course ? course.title : ""],
    ["Duration", durationText(data)],
    ["Full name", data.fullName],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Institution", data.university],
    ["Year of study", data.yearOfStudy],
    ["Motivation", data.motivation],
  ];
}

// To you: a new application arrived
export function applicationAdminEmail(data, track, course) {
  const content = {
    title: "New application received",
    intro: `${data.fullName} has applied for training.`,
    rows: applicationRows(data, track, course),
    link: adminUrl("applications"),
    linkLabel: "Open the admin dashboard",
  };

  return {
    subject: oneLine(
      `New application: ${data.fullName} (${TYPE_LABELS[data.trainingType]}, ${track.name})`
    ),
    html: layout(content),
    text: plainText(content),
  };
}

// To the applicant: confirmation
export function applicationConfirmationEmail(data, track, course) {
  const content = {
    title: "Thank you for applying",
    intro: `Hello ${data.fullName}, we have received your application to TRIVOLT HUB. Here is what you sent us. We will review it and contact you.`,
    rows: applicationRows(data, track, course).slice(0, 4),
    link: null,
    linkLabel: "",
  };

  return {
    subject: "We received your application - TRIVOLT HUB",
    html: layout(content),
    text: plainText(content),
  };
}

// To you: a new contact message arrived
export function contactAdminEmail(message) {
  const content = {
    title: "New contact message",
    intro: `${message.name} sent a message through the website. Reply to this email to answer them directly.`,
    rows: [
      ["Name", message.name],
      ["Email", message.email],
      ["Phone", message.phone],
      ["Subject", message.subject],
      ["Message", message.message],
    ],
    link: adminUrl("messages"),
    linkLabel: "Open the admin dashboard",
  };

  return {
    subject: oneLine(`New message: ${message.subject || message.name}`),
    html: layout(content),
    text: plainText(content),
  };
}