// Import required packages
const express = require("express");
const app = require("./app");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

// Load environment variables from .env file
dotenv.config();
const port = process.env.port || 3000;

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));
app.listen(port, "0.0.0.0", () => {
  console.log(`Example app listening on port ${port}`);
});
