
const express = require("express");
const router = express.Router();

const Participant = require("../models/Participant");

// GET all participants
router.get("/participants", async (req, res) => {
    try {
        const participants = await Participant.find();

        res.json({
            success: true,
            participants
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ADD participant
router.post("/participants", async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required"
            });
        }

        const participant = new Participant({
            name: name.trim(),
            email: email.trim().toLowerCase()
        });

        await participant.save();

        res.status(201).json({
            success: true,
            message: "Participant added successfully",
            participant
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Participant already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// SECRET SANTA DRAW
router.post("/draw", async (req, res) => {
    try {
        const participants = await Participant.find();

        if (participants.length < 2) {
            return res.status(400).json({
                success: false,
                message: "At least 2 participants are required"
            });
        }

        let shuffled;

        do {
            shuffled = [...participants];

            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));

                [shuffled[i], shuffled[j]] =
                [shuffled[j], shuffled[i]];
            }

        } while (
            participants.some((person, index) =>
                person._id.equals(shuffled[index]._id)
            )
        );

        const assignments = participants.map((person, index) => ({
            giver: person.name,
            receiver: shuffled[index].name
        }));

        res.json({
            success: true,
            message: "Secret Santa assignments generated!",
            assignments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
