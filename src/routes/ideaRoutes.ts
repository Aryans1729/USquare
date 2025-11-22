import { Router } from "express";
import { createIdea, listIdeas } from "../controllers/ideaController";

const router = Router();

router.post("/", createIdea);
router.get("/", listIdeas);

export const ideaRouter = router;

