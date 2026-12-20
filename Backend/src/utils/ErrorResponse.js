import { ERROR_TYPES } from './errorTypes.js';

const ControllerError = (err) => {
  console.error('Error:', err);

  if (err?.isAppError === true) {
    return {
      status: err.status,
      response: {
        success: false,
        type: err.type,
        message: err.message,
      },
    };
  }
  return {
    status: 500,
    response: {
      success: false,
      type: ERROR_TYPES.INTERNAL,
      message:'Internal Server Error',
    },
  };
};

export default ControllerError;