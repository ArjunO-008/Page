import { Note } from "../models/note.model.js";
import createError from "../services/createError.js";


const createNote = async (req, res) => {
    try {
        const user = req.userId;
        const { title, body } = req.body ?? {};

        if (title !== undefined && title !== null && typeof title !== 'string') {
            throw createError(400, 'Bad Request: Title must be a string');
        }
        if (body !== undefined && body !== null && typeof body !== 'string') {
            throw createError(400, 'Bad Request: Body must be a string');
        }

        const cleanBody = typeof body === 'string' ? body : '';
        const cleanTitle = typeof title === 'string' && title.trim().length > 0 ? title.trim() : 'Untitled';

        const data = {
            owner: user,
            title: cleanTitle,
            body: cleanBody,
        };

        const created = await Note.create(data);
        return res.status(201).json(created);

    } catch (err) {
        if (err.name === 'MongooseServerSelectionError' || err.name === 'MongoNetworkError') {
            err.status = 503;
            err.message = 'Service Unavailable: Database connection lost';
        }
        if (!err.status || err.status >= 500) {
            console.error('Internal Server Error:', err);
        }
        return res.status(err.status || 500).json({
            success: err.success ?? false,
            message: err.message || 'Internal Server Error',
        })

    }


};






















const getAllNotes = async () => {

};
const getNote = async () => {

};
const updateNote = async () => {

};
const deleteNote = async () => {

};

const noteHandler = {
    createNote,
    getAllNotes,
    getNote,
    updateNote,
    deleteNote,
}
export default noteHandler;