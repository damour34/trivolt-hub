import { Router } from "express";
import {
  listAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../controllers/coursesController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.use(requireAdmin);

router.get("/", listAllCourses);
router.post("/", createCourse);
router.put("/:id", updateCourse);
router.delete("/:id", deleteCourse);

export default router;