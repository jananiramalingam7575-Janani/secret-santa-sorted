
const express = require("express");
const router = express.Router();

const Participant = require("../models/Participant");
const Group = require("../models/Group");
const crypto = require("crypto");

// ========================================
// 1. CREATE GROUP
// ========================================
router.post("/groups", async (req, res) => {
    try {
        const { name, budget, date } = req.body;

        if (!name || !budget || !date) {
            return res.status(400).json({
                success: false,
                message: "Group name, budget and date are required"
            });
        }

        if (
            !name.trim() ||
            isNaN(Number(budget)) ||
            Number(budget) <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid group details"
            });
        }

        // Generate unique invitation code
        let code;
        let existingGroup;

        do {
            code = `SANTA-${crypto.randomBytes(3)
                .toString("hex")
                .toUpperCase()}`;

            existingGroup = await Group.findOne({ code });
        } while (existingGroup);

        const group = await Group.create({
            name: name.trim(),
            budget: Number(budget),
            date,
            code
        });

        res.status(201).json({
            success: true,
            message: "Group created successfully",
            group
        });

    } catch (error) {
        console.error("Create Group Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ========================================
// 2. GET GROUP BY INVITATION CODE
// ========================================
router.get("/groups/code/:code", async (req, res) => {
    try {
        const group = await Group.findOne({
            code: req.params.code.trim().toUpperCase()
        });

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Invalid invitation code"
            });
        }

        res.json({
            success: true,
            group
        });

    } catch (error) {
        console.error("Get Group By Code Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ========================================
// 3. GET GROUP BY ID
// ========================================
router.get("/groups/:id", async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found"
            });
        }

        res.json({
            success: true,
            group
        });

    } catch (error) {
        console.error("Get Group Error:", error);

        res.status(400).json({
            success: false,
            message: "Invalid group ID"
        });
    }
});


// ========================================
// 4. GET ALL PARTICIPANTS
// ========================================
router.get("/participants", async (req, res) => {
    try {
        const participants = await Participant.find();

        res.json({
            success: true,
            participants
        });

    } catch (error) {
        console.error("Get Participants Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ========================================
// 5. ADD PARTICIPANT
// ========================================
router.post("/participants", async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required"
            });
        }

        const participant = await Participant.create({
            name: name.trim(),
            email: email.trim().toLowerCase()
        });

        res.status(201).json({
            success: true,
            message: "Participant added successfully",
            participant
        });

    } catch (error) {
        console.error("Add Participant Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This email is already registered"
            });
        }

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ========================================
// 6. SECRET SANTA DRAW
// ========================================
router.post("/draw", async (req, res) => {
    try {
        const participants = await Participant.find();

        if (participants.length < 2) {
            return res.status(400).json({
                success: false,
                message: "At least 2 participants are required"
            });
        }

        // Sattolo shuffle: nobody gets themselves
        const shuffled = [...participants];

        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * i);

            [shuffled[i], shuffled[j]] = [
                shuffled[j],
                shuffled[i]
            ];
        }

        const assignments = participants.map((giver, index) => ({
            giver: {
                id: giver._id,
                name: giver.name,
                email: giver.email
            },

            receiver: {
                id: shuffled[index]._id,
                name: shuffled[index].name,
                email: shuffled[index].email
            }
        }));

        res.json({
            success: true,
            message: "Secret Santa draw completed successfully",
            assignments
        });

    } catch (error) {
        console.error("Secret Santa Draw Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// ========================================
// EXPORT ROUTER
// ========================================
module.exports = router;
