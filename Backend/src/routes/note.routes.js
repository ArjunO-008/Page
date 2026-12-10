import { Router } from "express";
import  authenticateUser from "../middleware/authenticateUser.middleware.js";
import noteHandler from "../controllers/note.controller.js";

const router = Router();

router.route('/notes').post( authenticateUser,noteHandler.createNote);
router.route('/notes').get(authenticateUser,noteHandler.getAllNotes);

router.route('/notes/:id').get(authenticateUser,noteHandler.getNote);
router.route('/notes/:id').patch(authenticateUser,noteHandler.updateNote);
router.route('/notes/:id').delete(authenticateUser,noteHandler.deleteNote);

export default router;