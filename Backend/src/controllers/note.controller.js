import {Note} from "../models/note.model.js";


const createNote = async (req, res) => {
    try {
        const user = req.userId;
        const title = req.body.title;
        const body = req.body.body;

        const data = {
            owner: user,
            title: title,
            body: body,
        }

        const created = await Note.create(data);
        return res.status(201).json(created);

    } catch (err) {
        console.error("Internal Server Error:", err);
        return res.status(err.status || 500).json({
            success: false,
            message: err.message,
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