const express = require("express");
const router = express.Router();
const Blog = require("../models/Blog");
const authenticateToken = require("../middleware/authMiddleware");
router.use(authenticateToken);

// GET API - Fetch all blogs
router.get("/", async (req, res) => {
    try {
        const blogs = await Blog.find({
    user: req.user.userId
}).sort({ createdAt: -1 });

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
    content: content.trim(),
    user: req.user.userId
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


// PUT API - Update an existing blog
router.put("/:id", async (req, res) => {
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

        const updatedBlog = await Blog.findOneAndUpdate(
    {
        _id: req.params.id,
        user: req.user.userId
    },
            {
                title: title.trim(),
                author: author.trim(),
                category: category.trim(),
                content: content.trim()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedBlog) {
            return res.status(404).json({
                message: "Blog not found!"
            });
        }

        res.status(200).json({
            message: "Blog updated successfully!",
            blog: updatedBlog
        });

    } catch (error) {
        res.status(400).json({
            message: "Error updating blog",
            error: error.message
        });
    }
});


 // DELETE API - Delete an existing blog
router.delete("/:id", async (req, res) => {
    try {
        const deletedBlog = await Blog.findOneAndDelete({
    _id: req.params.id,
    user: req.user.userId
});

        if (!deletedBlog) {
            return res.status(404).json({
                message: "Blog not found!"
            });
        }

        res.status(200).json({
            message: "Blog deleted successfully!",
            blog: deletedBlog
        });

    } catch (error) {
        res.status(400).json({
            message: "Error deleting blog",
            error: error.message
        });
    }
});



module.exports = router;