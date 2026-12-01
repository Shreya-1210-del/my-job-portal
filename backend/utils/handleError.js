export const handleError = (res, error, label) => {
    console.error(`${label} error:`, error);

    // bad ObjectId in the URL, e.g. /job/abc
    if (error.name === "CastError") {
        return res.status(400).json({ message: "Invalid id.", success: false });
    }
    // duplicate key (unique index)
    if (error.code === 11000) {
        return res.status(400).json({ message: "Already exists.", success: false });
    }
    return res.status(500).json({
        message: "Something went wrong. Please try again.",
        success: false,
    });
};
