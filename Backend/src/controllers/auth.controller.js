import authServices from '../services/auth.service.js';
import createError from '../utils/createError.js';
import ControllerError from '../utils/ErrorResponse.js';


const handleGoogleAuth = async (req, res) => {
    try {
        const credential = req?.body?.credential;
        if (!credential || !(typeof credential === "string") || !credential.trim()) {
            throw createError(400, "Credential is missing from the request body.");
        }

        const data = await authServices.verifyGoogleIdToken(credential);
        const user = await authServices.findOrCreateUser(data.user);
        const accessToken = authServices.generateAccessToken(user);
        return res.status(200).json(accessToken);

    } catch (err) {
        const { status, response } = ControllerError(err);
        return res.status(status).json(response);
    }


}

export default handleGoogleAuth;