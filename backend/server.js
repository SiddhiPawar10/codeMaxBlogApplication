
const express = require("express");
const cors = require("cors");
const path = require("path");

const blogRoutes = require("./routes/blogRoutes");
const authRoutes = require("./routes/authRoutes");
const connectDB = require("./db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "..")));

// API Routes
app.use("/api/blogs", blogRoutes);
app.use("/api/auth", authRoutes);

// Port configuration for local and production environments
const PORT = process.env.PORT || 5000;

// Additional routes
app.get("/about", (req, res) => {
    res.send("This is the Blog Application Backend.");
});

app.get("/blogs", (req, res) => {
    res.send("Here you will find all blogs.");
});

app.get("/api/blog", (req, res) => {
    res.json({
        title: "My First Blog",
        author: "Siddhi",
        category: "Technology"
    });
});

app.post("/api/test", (req, res) => {
    console.log("Received Data:", req.body);

    res.status(201).json({
        message: "Data received successfully!",
        data: req.body
    });
});

// Connect Database and Start Server
connectDB().then(() => {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server is running on port ${PORT}`);
    });
});
