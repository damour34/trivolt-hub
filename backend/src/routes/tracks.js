import { Router } from "express";
import { listTracks } from "../controllers/tracksController.js";

const router = Router();

router.get("/", listTracks);

export default router;