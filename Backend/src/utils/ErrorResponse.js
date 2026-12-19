import { ERROR_TYPES } from "./errorTypes.js";


const createResponse = (status, type, message) => {
    return {
        status,
        respoonse: {
            success: false,
            type,
            message,
        },
    }
}

const ControllerError = (err) => {

    if (!err || typeof err !== 'object') {
        console.error(' Non-error thrown:', err);
        return createResponse(500, ERROR_TYPES.INTERNAL, 'Internal Server Error');
    }

    //App Error:
    if (err.isAppError === true) {
        if (err.status >= 500) {
            console.error('AppError: ', err);
        }
        return createResponse(err.status, err.type, err.message);
    }

    //Database Error:
    if (err.name === 'MongooseServerSelectionError' || err.name === 'MongoNetworkError' || err.name === 'MongoNetworkTimeoutError') {
        console.error('DataBase Error', err);
        return createResponse(503, ERROR_TYPES.DATABASE, 'Database Service Unavalible');
    }

    if (err.name === 'VValidationError') {
        const firstMsg = Object.values(err.errors || {}[0]?.message);
        return createResponse(400, ERROR_TYPES.VALIDATION, firstMsg || 'Invalid Input Data');
    }

    if (err.name === 'CastError') {
        return createResponse(400, ERROR_TYPES.VALIDATION, `Invalid ${err.path || 'parameter'} format `);
    }

    if (err.code === 11000) {
        const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0];
        const message = duplicateField
            ? `${duplicateField} already exists`
            : 'Duplicate resource';
        return buildResponse(409, ERROR_TYPES.CONFLICT, message);
    }

    //JWT Error:
    if (err.name === 'TokenExpiredError') {
        return createResponse(401, ERROR_TYPES.AUTH, 'Token has expired');
    }

    if (err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
        return createResponse(401, ERROR_TYPES.AUTH, 'Invalid authentication token');
    }

    //GoogleAuth Error:
    if (isGoogleAuthError(err)) {
        if (err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT' || err.status >= 500) {
            console.error('Google Auth Error:', err);
            return createResponse(
                502,
                ERROR_TYPES.EXTERNAL_SERVICE,
                'Authentication provider temporarily unavailable'
            );
        }
        return createResponse(401, ERROR_TYPES.AUTH, 'Invalid Google authentication token');
    }

    //Unknown or Un-Handled Error:
    console.error('Error:', err);
    return buildResponse(500, ERROR_TYPES.INTERNAL, 'Internal Server Error');
}

const isGoogleAuthError = (err) => {
    const msg = typeof err.message === 'string' ? err.message : '';
    return (
        err.isGoogleAuthError === true ||
        msg.includes('Wrong recipient') ||
        msg.includes('Token used too late') ||
        msg.includes('Token used too early') ||
        msg.includes('Invalid token signature') ||
        msg.includes('No pem found for envelope') ||
        msg.includes('Can\'t parse token envelope') ||
        err.config?.url?.includes('googleapis.com')
    );
};

