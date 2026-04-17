import express from "express";
import {
  addMemberToChurch,
  getMembers,
} from "../controllers/church.controller";
import { userAuthMiddleware } from "../middlewares/auth";

const router = express.Router();

router.post("/add", userAuthMiddleware, addMemberToChurch);
router.get("/members", userAuthMiddleware, getMembers);

export default router;
