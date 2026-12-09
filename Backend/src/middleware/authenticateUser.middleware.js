import jwt from 'jsonwebtoken';

const authenticateUser = (req, res, next) => {
    try {
        const authHead = req?.headers?.authorization;
        if (!authHead || !authHead.startsWith('Bearer ')) {
            const err = new Error("Invalid Token");
            err.status = 401;
            err.success = false;
            throw err;
        }
        const token = authHead.trim().split(/\s+/)[1];
        if (!token) {
            const err = new Error("Invalid Token");
            err.status = 401;
            err.success = false;
            throw err;
        }

        const decode = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256'],
                issuer: 'page-api',
                audience: 'page-api',

            },
        )
        if (!decode || typeof decode.sub !== 'string' || decode.sub.trim() === '' ) {
            const err = new Error("Invalid Token");
            err.status = 401;
            err.success = false;
            throw err;
        }

        req.userId = decode.sub;
        next();

    } catch (err) {
        err.status = err.status || 401;
        err.success = false;
        next(err);
    }


}
export default authenticateUser;