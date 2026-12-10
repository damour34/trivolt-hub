import { Router } from "express";
import {
  submitContact,
  listContactMessages,
  setContactRead,
} from "../controllers/contactController.js";
import { requireAdmin } from "../middleware/auth.js";
import { contactLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post("/", contactLimiter, submitContact);
router.get("/", requireAdmin, listContactMessages);
router.patch("/:id/read", requireAdmin, setContactRead);

export default router;