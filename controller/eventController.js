const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { Parser } = require("json2csv");

// Create Event
exports.createEvent = async (req, res) => {
    try {
        const { name, date, capacity } = req.body;
        const event = new Event({
            name,
            date,
            capacity,
            availableSeats: capacity,
            creator: req.user.id
        });
        await event.save();
        res.status(201).json(event);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Get All Events (with filtering and pagination)
exports.getEvents = async (req, res) => {
    try {
        const { start, end, page = 1, limit = 10 } = req.query;
        let query = {};

        if (start || end) {
            query.date = {};
            if (start) query.date.$gte = new Date(start);
            if (end) query.date.$lte = new Date(end);
        }

        const events = await Event.find(query)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .populate("creator", "name email")
            .exec();

        const count = await Event.countDocuments(query);

        res.json({
            events,
            totalPages: Math.ceil(count / limit),
            currentPage: Number(page)
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Update Event
exports.updateEvent = async (req, res) => {
    try {
        const { name, date, capacity } = req.body;
        let event = await Event.findById(req.params.id);

        if (!event) return res.status(404).json({ message: "Event not found" });

        // Check if user is the creator or an admin
        if (event.creator.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        if (capacity && capacity < (event.capacity - event.availableSeats)) {
            return res.status(400).json({ message: "Capacity cannot be less than already booked seats" });
        }

        if (capacity) {
            const bookedSeats = event.capacity - event.availableSeats;
            event.availableSeats = capacity - bookedSeats;
            event.capacity = capacity;
        }

        if (name) event.name = name;
        if (date) event.date = date;

        await event.save();
        res.json(event);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Delete Event
exports.deleteEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: "Event not found" });

        // Check if user is the creator or an admin
        if (event.creator.toString() !== req.user.id && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Event.findByIdAndDelete(req.params.id);
        // Also delete associated bookings
        await Booking.deleteMany({ event: req.params.id });

        res.json({ message: "Event deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Book Event
exports.bookEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) return res.status(404).json({ message: "Event not found" });

        if (event.availableSeats <= 0) {
            return res.status(400).json({ message: "No seats available" });
        }

        // Check if user already booked this event
        const existingBooking = await Booking.findOne({ event: event._id, user: req.user.id });
        if (existingBooking) {
            return res.status(400).json({ message: "You have already booked this event" });
        }

        const booking = new Booking({
            event: event._id,
            user: req.user.id
        });

        await booking.save();

        event.availableSeats -= 1;
        await event.save();

        res.status(201).json({ message: "Event booked successfully", booking });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};

// Export Bookings as CSV
exports.exportBookingsCSV = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("event", "name date")
            .populate("user", "name email");

        const fields = [
            { label: "Booking ID", value: "_id" },
            { label: "Event Name", value: "event.name" },
            { label: "Event Date", value: "event.date" },
            { label: "User Name", value: "user.name" },
            { label: "User Email", value: "user.email" },
            { label: "Booked At", value: "bookedAt" }
        ];

        const json2csvParser = new Parser({ fields });
        const csv = json2csvParser.parse(bookings);

        res.header("Content-Type", "text/csv");
        res.attachment("bookings.csv");
        res.send(csv);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
};
