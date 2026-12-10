
import prisma from "../config/prisma.js";
import {
  EMAIL_REGEX,
  PHONE_REGEX,
} from "../utils/validateApplication.js";
import { notifyNewContact } from "../utils/notifications.js";

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

export async function submitContact(req, res) {
  const name = clean(req.body?.name);
  const email = clean(req.body?.email).toLowerCase();
  const phone = clean(req.body?.phone);
  const subject = clean(req.body?.subject);
  const message = clean(req.body?.message);

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({
      error: "Name must be between 2 and 100 characters.",
    });
  }

  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({
      error: "Please enter a valid email address.",
    });
  }

  if (phone && !PHONE_REGEX.test(phone)) {
    return res.status(400).json({
      error: "Please enter a valid phone number.",
    });
  }

  if (subject.length > 150) {
    return res.status(400).json({
      error: "Subject must be 150 characters or fewer.",
    });
  }

  if (message.length < 10 || message.length > 3000) {
    return res.status(400).json({
      error: "Message must be between 10 and 3000 characters.",
    });
  }

  // First save the contact message in Neon.
  const created = await prisma.contactMessage.create({
    data: {
      name,
      email,
      phone: phone || null,
      subject: subject || null,
      message,
    },
    select: {
      id: true,
    },
  });

  // Then attempt the admin email notification.
  let emailNotification;

  try {
    emailNotification = await notifyNewContact({
      name,
      email,
      phone,
      subject,
      message,
    });
  } catch (error) {
    console.error(
      "CONTACT EMAIL PROCESS ERROR:",
      error.message
    );

    emailNotification = {
      success: false,
      error: error.message,
    };
  }

  // The message remains saved even if email delivery fails.
  return res.status(201).json({
    id: created.id,
    message: "Your contact message has been received.",
    emailNotification: {
      sent: emailNotification?.success === true,
      ...(emailNotification?.success
        ? { emailId: emailNotification.id }
        : { error: emailNotification?.error || "Email delivery failed." }),
    },
  });
}

export async function listContactMessages(req, res) {
  const messages = await prisma.contactMessage.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  res.json(messages);
}

export async function setContactRead(req, res) {
  const id = Number(req.params.id);
  const isRead = req.body?.isRead;

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      error: "Invalid message id.",
    });
  }

  if (typeof isRead !== "boolean") {
    return res.status(400).json({
      error: "isRead must be true or false.",
    });
  }

  try {
    await prisma.contactMessage.update({
      where: { id },
      data: { isRead },
    });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({
        error: "Message not found.",
      });
    }

    throw err;
  }

  res.json({
    id,
    isRead,
  });
}
