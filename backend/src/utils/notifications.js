
import { sendEmailSafely } from "./mailer.js";

import {
  applicationAdminEmail,
  applicationConfirmationEmail,
  contactAdminEmail,
} from "./emailTemplates.js";

function adminRecipients() {
  return (process.env.ADMIN_NOTIFY_EMAIL || "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
}

export async function notifyNewApplication({ data, track, course }) {
  const admins = adminRecipients();

  const jobs = [];

  if (admins.length > 0) {
    jobs.push(
      sendEmailSafely({
        to: admins,
        replyTo: data.email,
        ...applicationAdminEmail(data, track, course),
      })
    );
  } else {
    console.error(
      "APPLICATION NOTIFICATION SKIPPED: ADMIN_NOTIFY_EMAIL is missing."
    );
  }

  jobs.push(
    sendEmailSafely({
      to: data.email,
      replyTo: process.env.EMAIL_REPLY_TO || undefined,
      ...applicationConfirmationEmail(data, track, course),
    })
  );

  return Promise.all(jobs);
}

export async function notifyNewContact(message) {
  const admins = adminRecipients();

  if (admins.length === 0) {
    console.error(
      "CONTACT NOTIFICATION FAILED: ADMIN_NOTIFY_EMAIL is missing."
    );

    return {
      success: false,
      error: "Admin notification recipient is not configured.",
    };
  }

  const result = await sendEmailSafely({
    to: admins,
    replyTo: message.email,
    ...contactAdminEmail(message),
  });

  if (result.success) {
    console.log("CONTACT NOTIFICATION SENT:", result.id);
  } else {
    console.error(
      "CONTACT NOTIFICATION NOT SENT:",
      result.error
    );
  }

  return result;
}
