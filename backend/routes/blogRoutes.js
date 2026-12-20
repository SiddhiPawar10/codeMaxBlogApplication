const express = require("express");
const router = express.Router();
const Blog = require("../models/Blog");

// GET API - Fetch all blogs
router.get("/", async (req, res) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });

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

// POST API - Create a new blog
router.post("/", async (req, res) => {
    try {
        const { title, author, category, content } = req.body || {};

        if (!title || !author || !category || !content) {
            return res.status(400).json({
                message: "All fields are required!"
            });
        }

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

        const newBlog = await Blog.create({
            title: title.trim(),
            author: author.trim(),
            category: category.trim(),
            content: content.trim()
        });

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