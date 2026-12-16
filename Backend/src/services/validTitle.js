import createError from "../utils/createError.js";
import { Note } from "../models/note.model.js";

const validTitle = async (userID, title, excludeNoteId = null) => {
    if (!userID || typeof title !== 'string') {
        throw createError(400, 'Invalid user ID or title');
    }

    const trimmed = title.trim();
    const baseTitle = trimmed !== '' ? trimmed : 'Untitled';

    const query = {
        owner: userID,
        title: {
            $gte: baseTitle,
            $lt: `${baseTitle}\uffff`,
        },
    };

    if (excludeNoteId) {
        query._id = { $ne: excludeNoteId };
    }

    const notes = await Note.find(query)
        .collation({ locale: 'simple' })
        .select('title -_id')
        .lean();

    if (notes.length === 0) {
        return baseTitle;
    }

    const matchingTitles = notes
        .map((note) => note.title)
        .filter((t) => {
            if (t === baseTitle) return true;
            if (!t.startsWith(baseTitle)) return false;

            const suffix = t.slice(baseTitle.length);
            return suffix.length > 0 && [...suffix].every((ch) => ch >= '0' && ch <= '9');
        });

    if (matchingTitles.length === 0) {
        return baseTitle;
    }

    let maxSuffix = -1n;

    for (const t of matchingTitles) {
        const suffix = t === baseTitle ? 0n : BigInt(t.slice(baseTitle.length));
        if (suffix > maxSuffix) {
            maxSuffix = suffix;
        }
    }

    return `${baseTitle}${maxSuffix + 1n}`;
};

export default validTitle;