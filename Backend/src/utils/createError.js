const createError = (status,message,type) =>{
    const err = new Error(message);
    err.status = status;
    err.type = type; 
    return err;
}
export default createError;