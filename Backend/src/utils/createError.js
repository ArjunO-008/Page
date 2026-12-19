const createError = (status, message) => {
    const err = new Error(message);
    err.status = status;
    err.isAppError = true;
    return err;
}
export default createError;