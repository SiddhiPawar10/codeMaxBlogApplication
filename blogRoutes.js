
const express = require("express");

const router = express.Router();

// Temporary blog data
const blogs = [
    {
        id: 1,
        title: "Introduction to Java",
        author: "Siddhi",
        category: "Programming",
        content: "Java is an object-oriented programming language."
    },
    {
        id: 2,
        title: "Introduction to Web Development",
        author: "Siddhi",
        category: "Technology",
        content: "Web development is used to create websites."
    }
];

// GET API - Display all blogs
router.get("/", (req, res) => {
    try {
        res.status(200).json({
            message: "All blogs fetched successfully!",
            blogs: blogs
        });
    } catch (error) {
        res.status(500).json({
            message: "Error fetching blogs",
            error: error.message
        });
    }
});

// POST API - Create a new blog with validation
router.post("/", (req, res) => {
    try {
        const { title, author, category, content } = req.body || {};

        // Validate required fields
        if (!title || !author || !category || !content) {
            return res.status(400).json({
                message: "All fields are required!"
            });
        }

        // Validate that all fields are strings
        if (
            typeof title !== "string" ||
            typeof author !== "string" ||
            typeof category !== "string" ||
            typeof content !== "string"
        ) {
            return res.status(400).json({
                message: "All fields must contain text!"
            });
        }

        // Reject values containing only spaces
        if (
            !title.trim() ||
            !author.trim() ||
            !category.trim() ||
            !content.trim()
        ) {
            return res.status(400).json({
                message: "Fields cannot contain only spaces!"
            });
        }

        // Create new blog
        const newBlog = {
            id: blogs.length + 1,
            title: title.trim(),
            author: author.trim(),
            category: category.trim(),
            content: content.trim()
        };

        blogs.push(newBlog);

        res.status(201).json({
            message: "Blog created successfully!",
            blog: newBlog
        });

    } catch (error) {
        res.status(500).json({
            message: "Error creating blog",
            error: error.message
        });
    }
});

module.exports = router;
