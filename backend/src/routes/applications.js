import { Router } from "express";
import {
  submitApplication,
  listApplications,
  updateApplicationStatus,
} from "../controllers/applicationsController.js";
import { requireAdmin } from "../middleware/auth.js";
import { applicationLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post("/", applicationLimiter, submitApplication);
router.get("/", requireAdmin, listApplications);
router.patch("/:id/status", requireAdmin, updateApplicationStatus);

export default router;