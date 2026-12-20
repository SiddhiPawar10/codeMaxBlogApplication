
const API_URL = "http://localhost:5000/api/blogs";

// GET API - Fetch and display blogs on dashboard
async function fetchBlogs() {
    const blogContainer = document.getElementById("blogContainer");

    if (!blogContainer) return;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch blogs");
        }

        const data = await response.json();
        const blogs = data.blogs;

        // Update dashboard statistics
        const totalBlogs = document.getElementById("totalBlogs");
        const publishedBlogs = document.getElementById("publishedBlogs");
        const draftBlogs = document.getElementById("draftBlogs");

        if (totalBlogs) {
            totalBlogs.textContent = blogs.length;
        }

        if (publishedBlogs) {
            publishedBlogs.textContent = blogs.length;
        }

        if (draftBlogs) {
            draftBlogs.textContent = 0;
        }

        // Display blogs
        blogContainer.innerHTML = "";

        if (blogs.length === 0) {
            blogContainer.textContent = "No blogs available yet. Create your first blog!";
            return;
        }

        blogs.forEach(blog => {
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

            blogCard.append(category, title, content, status);
            blogContainer.appendChild(blogCard);
        });

    } catch (error) {
        console.error("Error fetching blogs:", error);

        blogContainer.textContent =
            "Unable to load blogs. Please check the backend server.";
    }
}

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

// Run GET API when dashboard is opened
fetchBlogs();
