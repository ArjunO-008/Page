import { Router } from "express";
import handleGoogleAuth from '../controllers/auth.controller.js';
import authenticateUser from '../middleware/authenticateUser.middleware.js';

const router = Router();

router.route('/google').post(handleGoogleAuth);
router.route('/test').get(authenticateUser,(req,res) => {
    res.status(200).json({userId:req.userId});

});
export default router;