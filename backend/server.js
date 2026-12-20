
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const santaRoutes = require("./routes/santaRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to Secret Santa MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB Connected Successfully!"))
    .catch((error) => console.log("MongoDB Error:", error.message));

// Home route
app.get("/", (req, res) => {
    res.send("Secret Santa Server is Running!");
});

// API routes
app.use("/api/santa", santaRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
