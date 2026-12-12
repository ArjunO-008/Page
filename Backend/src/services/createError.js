const createError = (status,message) =>{
    const err = new Error(message);
    err.status = status;
    err.success = false;
    return err;
}
export default createError;