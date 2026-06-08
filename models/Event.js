const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Date,
        required: true
    },
    capacity: {
        type: Number,
        required: true
    },
    availableSeats: {
        type: Number,
        required: true
    },
    creator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, { timestamps: true });

// Ensure availableSeats is initialized to capacity if not provided
eventSchema.pre("save", function(next) {
    if (this.isNew && this.availableSeats === undefined) {
        this.availableSeats = this.capacity;
    }
    next();
});

module.exports = mongoose.model("Event", eventSchema);
