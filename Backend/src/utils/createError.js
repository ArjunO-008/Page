import { ERROR_TYPES } from "./errorTypes";

const ALLOWED_TYPES = new Set(Object.values(ERROR_TYPES));
const isDev = process.env.NODE_ENV !== 'production';

const createError = (status, message, type) => {

    const isValidStatus =
        Number.isInteger(status) && status >= 400 && status < 600;
    if (!isValidStatus && isDev) {
        console.warn(`[createError] Invalid HTTP status received: ${status}. Defaulting to 500.`);
    }
    const validStatus = isValidStatus ? status : 500;

    const isValidMessage = typeof message === 'string' && message.trim() !== '';
    if (!isValidMessage && isDev) {
        console.warn(`[createError] Empty or non-string message received. Using fallback.`);
    }
    const validMessage = isValidMessage ? message : 'Internal Server Error';

    let validType = ERROR_TYPES.INTERNAL;
    if (type !== undefined) {
        if (ALLOWED_TYPES.has(type)) {
            validType = type;
        } else if (isDev) {
            console.warn(`[createError] Unrecognized error type: "${type}". Defaulting to ${ERROR_TYPES.INTERNAL}.`);
        }
    }

    const err = new Error(validMessage);
    err.status = validStatus;
    err.type = validType;
    err.isAppError = true;

    if (Error.captureStackTrace) {
        Error.captureStackTrace(err, createError);
    }

    return err;
};

export default createError;