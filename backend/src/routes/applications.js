import { Router } from "express";
import { submitApplication, listApplications } from "../controllers/applicationsController.js";
import { requireAdmin } from "../middleware/auth.js";
import { applicationLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.post("/", applicationLimiter, submitApplication);
router.get("/", requireAdmin, listApplications);

export default router;