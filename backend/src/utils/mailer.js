
const RESEND_URL = "https://api.resend.com/emails";

function isConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() &&
    process.env.EMAIL_FROM?.trim()
  );
}

async function sendEmail({ to, subject, html, text, replyTo }) {
  if (!isConfigured()) {
    throw new Error(
      "Resend is not configured: RESEND_API_KEY or EMAIL_FROM is missing."
    );
  }

  if (!to || (Array.isArray(to) && to.length === 0)) {
    throw new Error("Email recipient is missing.");
  }

  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM.trim(),
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
    signal: AbortSignal.timeout(15000),
  });

  const body = await response.text();

  let result = {};
  try {
    result = body ? JSON.parse(body) : {};
  } catch {
    result = { message: body };
  }

  if (!response.ok) {
    throw new Error(
      `Resend API error (${response.status}): ${
        result.message || result.name || body || "Unknown error"
      }`
    );
  }

  if (!result.id) {
    throw new Error(
      `Resend returned success without an email ID: ${body}`
    );
  }

  console.log("Resend accepted email:", result.id);

  return {
    success: true,
    id: result.id,
  };
}

export async function sendEmailSafely(message) {
  try {
    return await sendEmail(message);
  } catch (error) {
    console.error("EMAIL DELIVERY FAILED:", error.message);

    return {
      success: false,
      error: error.message,
    };
  }
}
