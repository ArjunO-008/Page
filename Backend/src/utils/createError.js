import { ERROR_TYPES, STATUS_TO_TYPE } from './errorTypes.js';

const createError = (status, message) => {
  if (!Number.isInteger(status) || status < 400 || status > 599) {
    throw new TypeError(`createError: status must be a number between 400 and 599, got ${status}`);
  }
  if (typeof message !== 'string' || message.trim() === '') {
    throw new TypeError('createError: message is required');
  }

  const err = new Error(message.trim());
  err.status = status;
  err.type = STATUS_TO_TYPE[status] ?? ERROR_TYPES.INTERNAL;
  err.isAppError = true;
  Error.captureStackTrace?.(err, createError);
  return err;
};

export default createError;