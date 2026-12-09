import { Router } from "express";
import handleGoogleAuth from '../controllers/auth.controller.js';
import authenticateUser from '../middleware/authenticateUser.middleware.js';

const router = Router();

router.route('/google').post(handleGoogleAuth);
export default router;