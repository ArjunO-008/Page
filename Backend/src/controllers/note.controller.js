import { Note } from "../models/note.model.js";
import createError from "../services/createError.js";
import validTitle from "../services/validTitle.js";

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
        const cleanTitle = await validTitle(user, title ?? '');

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
        });
    }
};

const getAllNotes = async (req, res) => {

    try {
        const user = req.userId;

        const rawPage = req.query.page ?? 1;
        const rawLimit = req.query.limit ?? 20;

        const page = Number(rawPage);
        const limit = Number(rawLimit);

        if (!Number.isInteger(page) || page < 1) {
            throw createError(400, 'Bad Request: page must be a positive integer');
        }

        if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
            throw createError(400, `Bad Request: limit must be an integer between 1 and ${MAX_LIMIT}`);
        }

        const skip = (page - 1) * limit;
        const results = await Note.find({ owner: user })
            .select('-body')
            .sort({ updatedAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit + 1)
            .lean();

        const hasNextPage = results.length > limit;
        const notes = hasNextPage ? results.slice(0, limit) : results;

        return res.status(200).json({
            success: true,
            notes,
            pagination: {
                page,
                limit,
                count: notes.length,
                hasNextPage,
                hasPrevPage: page > 1,
            },
        });


    } catch (err) {
        if (!err.status || err.status >= 500) {
            console.error('Internal Server Error:', err);
        }
        return res.status(err.status || 500).json({
            success: err.success ?? false,
            message: err.message || 'Internal Server Error',
        });

    }

};

const getNote = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.userId;

        if (!userId) {
            throw createError(401, 'Unauthorized: User not authenticated');
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw createError(400, 'Invalid note ID format');
        }

        const note = await Note.findOne({ _id: id, owner: userId });

        if (!note) {
            throw createError(404, 'Note not found');
        }

        return res.status(200).json(note);
    } catch (err) {
        if (!err.status || err.status >= 500) {
            console.error('Internal Server Error:', err);
        }
        return res.status(err.status || 500).json({
            success: err.success ?? false,
            message: err.message || 'Internal Server Error',
        });

    }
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