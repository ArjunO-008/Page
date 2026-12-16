import ERROR_TYPES from "./errorTypes";

/**
 * @param {number} status
 * @param {string} message
 * @param {import('./errorTypes.js').ErrorType} type
 */

const createError = (status,message,type) =>{
    const err = new Error(message);
    err.status = status;
    err.type = ERROR_TYPES[type]; 
    return err;
}
export default createError;