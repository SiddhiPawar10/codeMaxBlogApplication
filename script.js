
const API_URL = "http://localhost:5000/api/blogs";
let allBlogs = [];


// GET API - Fetch blogs from MongoDB
async function fetchBlogs() {
    const blogContainer = document.getElementById("blogContainer");

    if (!blogContainer) return;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch blogs");
        }

        const data = await response.json();
        allBlogs = data.blogs;

        // Update dashboard statistics
        document.getElementById("totalBlogs").textContent = allBlogs.length;
        document.getElementById("publishedBlogs").textContent = allBlogs.length;
        document.getElementById("draftBlogs").textContent = 0;

        // Populate category filter
        const categoryFilter = document.getElementById("categoryFilter");
        const selectedCategory = categoryFilter.value;

        const categories = [...new Set(
            allBlogs.map(blog => blog.category)
        )];

        categoryFilter.innerHTML =
            '<option value="all">All Categories</option>';

        categories.forEach(category => {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });

        if (categories.includes(selectedCategory)) {
            categoryFilter.value = selectedCategory;
        }

        displayBlogs();

    } catch (error) {
        console.error("Error fetching blogs:", error);
        blogContainer.textContent =
            "Unable to load blogs. Please check the backend server.";
    }
}


// Search and filter blogs
function displayBlogs() {
    const blogContainer = document.getElementById("blogContainer");

    const searchText = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const selectedCategory =
        document.getElementById("categoryFilter").value;

    const filteredBlogs = allBlogs.filter(blog => {

        const matchesSearch =
            blog.title.toLowerCase().includes(searchText) ||
            blog.content.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            blog.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    blogContainer.innerHTML = "";

    if (filteredBlogs.length === 0) {
        blogContainer.textContent = "No matching blogs found.";
        return;
    }

    filteredBlogs.forEach(blog => {
        const blogCard = document.createElement("div");
        blogCard.className = "blog-card";

        const category = document.createElement("span");
        category.className = "post-category";
        category.textContent = blog.category;

        const title = document.createElement("h3");
        title.textContent = blog.title;

        const content = document.createElement("p");
        content.textContent = blog.content;

        const status = document.createElement("span");
        status.className = "post-status";
        status.textContent = "Published";

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.addEventListener("click", () => {
            editBlog(blog);
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteBlog(blog._id);
        });

        blogCard.append(
            category,
            title,
            content,
            status,
            editButton,
            deleteButton
        );

        blogContainer.appendChild(blogCard);
    });
}


// Search input event
document.getElementById("searchInput").addEventListener("input", displayBlogs);

// Category filter event
document.getElementById("categoryFilter").addEventListener("change", displayBlogs);


// POST API - Create a new blog
const blogForm = document.getElementById("blogForm");

if (blogForm) {
    blogForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const newBlog = {
            title: document.getElementById("blogTitle").value,
            author: "Siddhi",
            category: document.getElementById("blogCategory").value,
            content: document.getElementById("blogContent").value
        };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newBlog)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to publish blog");
            }

            alert("Blog published successfully!");

            blogForm.reset();

            window.location.href = "dashboard.html";

        } catch (error) {
            console.error("Error creating blog:", error);
            alert("Unable to publish blog. Please try again.");
        }
    });
}



// PUT API - Open Edit Blog Modal
function editBlog(blog) {
    document.getElementById("editBlogId").value = blog._id;
    document.getElementById("editTitle").value = blog.title;
    document.getElementById("editCategory").value = blog.category;
    document.getElementById("editContent").value = blog.content;

    document.getElementById("editModal").style.display = "flex";
}

// Close Edit Modal
document.getElementById("cancelEdit").addEventListener("click", () => {
    document.getElementById("editModal").style.display = "none";
});

// Close modal when clicking outside it
document.getElementById("editModal").addEventListener("click", (event) => {
    if (event.target.id === "editModal") {
        document.getElementById("editModal").style.display = "none";
    }
});

// Save Updated Blog
document.getElementById("editBlogForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const blogId = document.getElementById("editBlogId").value;

    const updatedBlog = {
        title: document.getElementById("editTitle").value.trim(),
        author: "Siddhi",
        category: document.getElementById("editCategory").value.trim(),
        content: document.getElementById("editContent").value.trim()
    };

    if (!updatedBlog.title || !updatedBlog.category || !updatedBlog.content) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${blogId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedBlog)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to update blog");
        }

        alert("Blog updated successfully!");

        document.getElementById("editModal").style.display = "none";

        fetchBlogs();

    } catch (error) {
        console.error("Error updating blog:", error);
        alert(error.message || "Unable to update blog.");
    }
});



// Store the ID of the blog selected for deletion
let selectedBlogId = null;

// Open Delete Confirmation Modal
function deleteBlog(blogId) {
    selectedBlogId = blogId;

    document.getElementById("deleteModal").style.display = "flex";
}

// Cancel Delete
document.getElementById("cancelDelete").addEventListener("click", () => {
    selectedBlogId = null;
    document.getElementById("deleteModal").style.display = "none";
});

// Close modal when clicking outside
document.getElementById("deleteModal").addEventListener("click", (event) => {
    if (event.target.id === "deleteModal") {
        selectedBlogId = null;
        document.getElementById("deleteModal").style.display = "none";
    }
});

// Confirm and Delete Blog
document.getElementById("confirmDelete").addEventListener("click", async () => {
    if (!selectedBlogId) return;

    const deleteButton = document.getElementById("confirmDelete");
    deleteButton.disabled = true;
    deleteButton.textContent = "Deleting...";

    try {
        const response = await fetch(`${API_URL}/${selectedBlogId}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to delete blog");
        }

        document.getElementById("deleteModal").style.display = "none";

        selectedBlogId = null;

        await fetchBlogs();

    } catch (error) {
        console.error("Error deleting blog:", error);
        alert(error.message || "Unable to delete blog.");

    } finally {
        deleteButton.disabled = false;
        deleteButton.textContent = "Yes, Delete";
    }
});



// Run GET API when dashboard is opened
fetchBlogs();
