
const API_URL = "http://localhost:5000/api/blogs";
let allBlogs = [];
let selectedBlogId = null;


// ==========================================
// AUTHENTICATION HELPERS
// ==========================================

// Get JWT token and attach it to API requests
function getAuthHeaders(headers = {}) {
    const token = localStorage.getItem("token");

    return {
        ...headers,
        "Authorization": `Bearer ${token}`
    };
}


// Handle expired or invalid login
function handleAuthError(response) {
    if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        alert("Your session has expired. Please log in again.");
        window.location.replace("login.html");

        return true;
    }

    return false;
}


// ==========================================
// GET API - FETCH USER'S BLOGS
// ==========================================

async function fetchBlogs() {
    const blogContainer = document.getElementById("blogContainer");

    // Run only on the dashboard
    if (!blogContainer) return;

    try {
        const response = await fetch(API_URL, {
            method: "GET",
            headers: getAuthHeaders()
        });

        if (handleAuthError(response)) return;

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to fetch blogs.");
        }

        allBlogs = data.blogs || [];

        // Update dashboard statistics
        const totalBlogs = document.getElementById("totalBlogs");
        const publishedBlogs = document.getElementById("publishedBlogs");
        const draftBlogs = document.getElementById("draftBlogs");

        if (totalBlogs) {
            totalBlogs.textContent = allBlogs.length;
        }

        if (publishedBlogs) {
            publishedBlogs.textContent = allBlogs.length;
        }

        if (draftBlogs) {
            draftBlogs.textContent = 0;
        }

        // Populate category filter
        const categoryFilter = document.getElementById("categoryFilter");

        if (categoryFilter) {
            const selectedCategory = categoryFilter.value;

            const categories = [
                ...new Set(allBlogs.map(blog => blog.category))
            ];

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
        }

        displayBlogs();

    } catch (error) {
        console.error("Error fetching blogs:", error);

        blogContainer.textContent =
            "Unable to load blogs. Please check the backend server.";
    }
}


// ==========================================
// SEARCH AND FILTER BLOGS
// ==========================================

function displayBlogs() {
    const blogContainer = document.getElementById("blogContainer");
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    // Run only when dashboard elements exist
    if (!blogContainer || !searchInput || !categoryFilter) {
        return;
    }

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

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


// Search event
const searchInput = document.getElementById("searchInput");

if (searchInput) {
    searchInput.addEventListener("input", displayBlogs);
}


// Category filter event
const categoryFilter = document.getElementById("categoryFilter");

if (categoryFilter) {
    categoryFilter.addEventListener("change", displayBlogs);
}


// ==========================================
// POST API - CREATE A NEW BLOG
// ==========================================

const blogForm = document.getElementById("blogForm");

if (blogForm) {
    blogForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const newBlog = {
            title: document.getElementById("blogTitle").value.trim(),
            author: "Siddhi",
            category: document.getElementById("blogCategory").value.trim(),
            content: document.getElementById("blogContent").value.trim()
        };

        if (
            !newBlog.title ||
            !newBlog.category ||
            !newBlog.content
        ) {
            alert("Please fill in all fields.");
            return;
        }

        const publishButton = blogForm.querySelector(
            'button[type="submit"]'
        );

        try {
            if (publishButton) {
                publishButton.disabled = true;
                publishButton.textContent = "Publishing...";
            }

            const response = await fetch(API_URL, {
                method: "POST",
                headers: getAuthHeaders({
                    "Content-Type": "application/json"
                }),
                body: JSON.stringify(newBlog)
            });

            if (handleAuthError(response)) return;

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error ||
                    result.message ||
                    "Failed to publish blog."
                );
            }

            alert("Blog published successfully!");

            blogForm.reset();

            window.location.href = "dashboard.html";

        } catch (error) {
            console.error("Error creating blog:", error);

            alert("Publish failed: " + error.message);

        } finally {
            if (publishButton) {
                publishButton.disabled = false;
                publishButton.textContent = "Publish Story →";
            }
        }
    });
}


// ==========================================
// PUT API - OPEN EDIT BLOG MODAL
// ==========================================

function editBlog(blog) {
    const editBlogId = document.getElementById("editBlogId");
    const editTitle = document.getElementById("editTitle");
    const editCategory = document.getElementById("editCategory");
    const editContent = document.getElementById("editContent");
    const editModal = document.getElementById("editModal");

    if (!editModal) return;

    editBlogId.value = blog._id;
    editTitle.value = blog.title;
    editCategory.value = blog.category;
    editContent.value = blog.content;

    editModal.style.display = "flex";
}


// Close Edit Modal
const cancelEdit = document.getElementById("cancelEdit");

if (cancelEdit) {
    cancelEdit.addEventListener("click", () => {
        document.getElementById("editModal").style.display = "none";
    });
}


// Close Edit Modal when clicking outside
const editModal = document.getElementById("editModal");

if (editModal) {
    editModal.addEventListener("click", (event) => {
        if (event.target.id === "editModal") {
            editModal.style.display = "none";
        }
    });
}


// ==========================================
// PUT API - SAVE UPDATED BLOG
// ==========================================

const editBlogForm = document.getElementById("editBlogForm");

if (editBlogForm) {
    editBlogForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const blogId = document.getElementById("editBlogId").value;

        const updatedBlog = {
            title: document.getElementById("editTitle").value.trim(),
            author: "Siddhi",
            category: document.getElementById("editCategory").value.trim(),
            content: document.getElementById("editContent").value.trim()
        };

        if (
            !updatedBlog.title ||
            !updatedBlog.category ||
            !updatedBlog.content
        ) {
            alert("Please fill in all fields.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/${blogId}`, {
                method: "PUT",
                headers: getAuthHeaders({
                    "Content-Type": "application/json"
                }),
                body: JSON.stringify(updatedBlog)
            });

            if (handleAuthError(response)) return;

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error ||
                    result.message ||
                    "Failed to update blog."
                );
            }

            alert("Blog updated successfully!");

            document.getElementById("editModal").style.display = "none";

            await fetchBlogs();

        } catch (error) {
            console.error("Error updating blog:", error);

            alert("Update failed: " + error.message);
        }
    });
}


// ==========================================
// DELETE API - OPEN DELETE CONFIRMATION
// ==========================================

function deleteBlog(blogId) {
    selectedBlogId = blogId;

    const deleteModal = document.getElementById("deleteModal");

    if (deleteModal) {
        deleteModal.style.display = "flex";
    }
}


// Cancel Delete
const cancelDelete = document.getElementById("cancelDelete");

if (cancelDelete) {
    cancelDelete.addEventListener("click", () => {
        selectedBlogId = null;

        document.getElementById("deleteModal").style.display = "none";
    });
}


// Close Delete Modal when clicking outside
const deleteModal = document.getElementById("deleteModal");

if (deleteModal) {
    deleteModal.addEventListener("click", (event) => {
        if (event.target.id === "deleteModal") {
            selectedBlogId = null;
            deleteModal.style.display = "none";
        }
    });
}


// ==========================================
// DELETE API - CONFIRM AND DELETE BLOG
// ==========================================

const confirmDelete = document.getElementById("confirmDelete");

if (confirmDelete) {
    confirmDelete.addEventListener("click", async () => {
        if (!selectedBlogId) return;

        const deleteButton = confirmDelete;

        deleteButton.disabled = true;
        deleteButton.textContent = "Deleting...";

        try {
            const response = await fetch(
                `${API_URL}/${selectedBlogId}`,
                {
                    method: "DELETE",
                    headers: getAuthHeaders()
                }
            );

            if (handleAuthError(response)) return;

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error ||
                    result.message ||
                    "Failed to delete blog."
                );
            }

            document.getElementById("deleteModal").style.display = "none";

            selectedBlogId = null;

            await fetchBlogs();

        } catch (error) {
            console.error("Error deleting blog:", error);

            alert("Delete failed: " + error.message);

        } finally {
            deleteButton.disabled = false;
            deleteButton.textContent = "Yes, Delete";
        }
    });
}


// ==========================================
// GET PROFILE API - LOGGED-IN USER
// ==========================================

async function loadUserProfile() {
    const token = localStorage.getItem("token");

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");

    if (!profileName) return;

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/me",
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (handleAuthError(response)) return;

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load profile.");
        }

        profileName.textContent = data.user.name;

        if (profileEmail) {
            profileEmail.textContent = data.user.email;
        }

    } catch (error) {
        console.error("Profile error:", error);

        profileName.textContent = "Unable to load profile";
    }
}


// Load profile only on Dashboard
if (document.getElementById("profileName")) {
    loadUserProfile();
}


// ==========================================
// LOGOUT
// ==========================================

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", function() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.replace("login.html");
    });
}


// ==========================================
// LOAD DASHBOARD BLOGS
// ==========================================

// This runs only when dashboard.html is open
fetchBlogs();
