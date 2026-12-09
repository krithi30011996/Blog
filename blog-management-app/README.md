# The Editorial — Full-Stack Blog Management Application

A complete, production-structured Blog Management Application featuring a minimal editorial Next.js frontend, an Express.js REST API backend with Multer image uploads, and persistent MySQL database storage.

---

## 1. Project Overview

**The Editorial** enables users to create, browse, read, update, and delete blog posts with cover images. Every operation communicates with a dedicated Express.js REST API backed by a MySQL (`blog_management`) database, with uploaded images stored on disk and served statically by Express.

---

## 2. Features

- **Homepage Blog Listing**: Responsive editorial grid displaying each blog's cover image, publish date, title, description excerpt, loading state, empty state, and error recovery.
- **Create Blog Post**: Dedicated form with live image preview, client & server-side validation (title length, description length, valid date, image MIME type & 5 MB size limit), and automatic redirect upon creation.
- **Edit Blog Post**: Pre-populates existing title, description, publish date, and cover image; supports optional image replacement (safely deleting the old image from disk) and toast notifications.
- **Delete Blog Post**: Confirmation modal before deletion, removes the record from MySQL, cleans up the associated uploaded image file, and updates the UI immediately.
- **Individual Blog Details**: Full article view with large cover image, formatted publish date, complete description, invalid ID / not-found handling, and Back to Home navigation.

---

## 3. Technology Stack

### Frontend
- **Next.js** (App Router)
- **React.js** & **JavaScript**
- **Tailwind CSS**
- **Axios** (API integration)
- **Lucide React** (icons)

### Backend
- **Node.js** & **Express.js**
- **REST API** architecture
- **Multer** (multipart/form-data image uploads)
- **CORS** & **dotenv**

### Database
- **MySQL** (`blog_management` database)
- **mysql2** (`mysql2/promise` connection pool with parameterized queries)

---

## 4. Project Structure

```text
blog-management-app/
├── frontend/
│   ├── app/
│   │   ├── page.js                  # Homepage (all blog posts)
│   │   ├── layout.js                # Root layout, fonts, Navbar, ToastProvider
│   │   ├── globals.css              # Tailwind CSS base styles
│   │   └── blogs/
│   │       ├── new/
│   │       │   └── page.js          # Add New Blog Post page
│   │       └── [id]/
│   │           ├── page.js          # Individual Blog Details page
│   │           └── edit/
│   │               └── page.js      # Edit Existing Blog Post page
│   ├── components/
│   │   ├── BlogCard.js              # Editorial blog card component
│   │   ├── BlogForm.js              # Reusable create/edit form with validation
│   │   ├── ConfirmModal.js          # Delete confirmation dialog
│   │   ├── Navbar.js                # Top navigation bar
│   │   └── ToastContext.js          # Global success/error toast notifications
│   ├── services/
│   │   └── blogService.js           # Axios API client & helpers
│   ├── public/
│   ├── next.config.mjs
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── config/
│   │   └── db.js                    # MySQL2 connection pool & testConnection
│   ├── controllers/
│   │   └── blogController.js        # CRUD handlers & input validation
│   ├── routes/
│   │   └── blogRoutes.js            # Express routes for /api/blogs
│   ├── middleware/
│   │   ├── upload.js                # Multer config & safe image deletion
│   │   └── errorHandler.js          # 404 & centralized error middleware
│   ├── uploads/                     # Uploaded blog images
│   ├── server.js                    # Express app entry point
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql                   # MySQL database & blogs table schema
├── .env.example
├── .gitignore
└── README.md
```

---

## 5. Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)
- **MySQL Server** (v8.0 or compatible)

---

## 6. MySQL Database Setup

1. Ensure your MySQL server is running.
2. Import the schema file `database/schema.sql` using the MySQL CLI:

```bash
mysql -u root -p < database/schema.sql
```

Or from inside the MySQL shell:

```sql
SOURCE /absolute/path/to/blog-management-app/database/schema.sql;
```

This creates the `blog_management` database and the `blogs` table with columns `id`, `title`, `description`, `image`, `publish_date`, `created_at`, and `updated_at`.

---

## 7. Backend Installation

```bash
cd backend
npm install
```

---

## 8. Frontend Installation

```bash
cd frontend
npm install
```

---

## 9. Environment Configuration

Copy the example environment files and fill in your local credentials (never commit `.env` or `.env.local` files):

### Backend (`backend/.env`)
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=blog_management
FRONTEND_URL=http://localhost:3000
```

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 10. Running the Application

Start the backend and frontend in separate terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:3000`):**
```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 11. REST API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Request Body / Params |
|---|---|---|---|
| `GET` | `/api/health` | Check API & MySQL connectivity | — |
| `GET` | `/api/blogs` | Retrieve all blog posts | — |
| `GET` | `/api/blogs/:id` | Retrieve a single blog post | `id` (positive integer) |
| `POST` | `/api/blogs` | Create a new blog post | `multipart/form-data`: `title`, `description`, `publish_date` (`YYYY-MM-DD`), `image` (JPG/JPEG/PNG/WEBP, max 5 MB) |
| `PUT` | `/api/blogs/:id` | Update an existing blog post | `multipart/form-data`: `title`, `description`, `publish_date`, optional `image` |
| `DELETE` | `/api/blogs/:id` | Delete a blog post & its image | `id` (positive integer) |

### Example Response (`GET /api/blogs/:id`)
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Designing Calm Editorial Interfaces",
    "description": "Full article text...",
    "image": "/uploads/blog-1733560000000-a1b2c3d4e5f6.jpg",
    "publish_date": "2026-12-07",
    "created_at": "2026-12-07T10:00:00.000Z",
    "updated_at": "2026-12-07T10:00:00.000Z"
  }
}
```
