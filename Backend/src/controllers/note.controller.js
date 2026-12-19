import { Note } from "../models/note.model.js";
import createError from "../utils/createError.js";
import validTitle from "../services/validTitle.js";
import mongoose from 'mongoose';

const MAX_LIMIT = 20;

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

const updateNote = async (req, res) => {

    try {

        const { id } = req.params;
        const userId = req.userId;

        if (!userId) {
            throw createError(401, "Unauthorized");
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw createError(400, 'Invalid note ID format');
        }

        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            throw createError(400, "Invalid request body");
        }

        const { title, body } = req.body;
        const setFields = {};

        if (title !== undefined) {
            if (typeof title !== "string" || title.trim().length === 0) {
                throw createError(400, "Title must be a non-empty string");
            }
            setFields.title = title.trim();
        }

        if (body !== undefined) {
            if (typeof body !== "string") {
                throw createError(400, "Body must be a string",);
            }
            setFields.body = body;
        }

        if (Object.keys(setFields).length === 0) {
            throw createError(400, "At least one supported field (title or body) must be provided");
        }

        const existingNote = await Note.findOne({ _id: id, owner: userId });
        if (!existingNote) {
            throw createError(404, "Note not found");
        }

        if (setFields.title !== undefined && setFields.title !== existingNote.title) {
            setFields.title = await validTitle(userId, setFields.title, id);
        }

        const updatedNote = await Note.findOneAndUpdate(
            { _id: id, owner: userId },
            {
                $set: setFields,
                $inc: { revision: 1 },
            },
            {
                returnDocument: 'after',
                runValidators: true,
            }
        );

        if (!updatedNote) {
            throw createError(404, "Note not found");
        }

        return res.status(200).json({
            success: true,
            note: updatedNote,
        });

    } catch (err) {
        if (!err.status || err.status >= 500) {
            console.error("Error updating note:", err);
        }
        return res.status(err.status || 500).json({
            success: false,
            message: err.status && err.status < 500 ? err.message : "Internal Server Error",
        });
    }
};

const deleteNote = async (req, res) => {
    try {

        const { id } = req.params;
        const userId = req.userId;

        if (!userId) {
            throw createError(401, 'Unauthorized');
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw createError(400, 'Invalid note ID');
        }

        const deletedNote = await Note.findOneAndDelete({
            _id: id,
            owner: userId,
        });

        if (!deletedNote) {
            throw createError(404, 'Note not found');
        }

        return res.status(200).json({
            success: true,
            message: 'Note deleted successfully',
            deletedNoteId: deletedNote._id,
        });
    } catch (err) {
        if (!err.status || err.status >= 500) {
            console.error('deleteNote error:', err);
        }

        return res.status(err.status || 500).json({
            success: false,
            message: err.message || 'Internal Server Error',
        });

    }

};

const noteHandler = {
    createNote,
    getAllNotes,
    getNote,
    updateNote,
    deleteNote,
}
export default noteHandler;