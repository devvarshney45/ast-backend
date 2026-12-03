# AstroMadhupriya Backend — Complete Intern Guide

Welcome! This guide explains **every folder, every file**, and especially **how Mongoose Models & Schemas work** in this Node.js + Express + MongoDB + Cloudinary backend.

Because your Next.js frontend is deployed on **Hostinger** and your backend is deployed separately on **Render**, keeping them in two separate folders (`astromadhu` and `astromadhu-backend`) makes deployment clean and independent.

---

## 1. Folder Structure Explained

```
astromadhu-backend/
├── server.js                  # Entry point: loads .env, connects MongoDB, seeds defaults, starts HTTP server
├── package.json               # Project dependencies & scripts (start, dev, seed, test)
├── .env                       # Secret keys (MONGO_URI, CLOUDINARY_*, ADMIN_SECRET) — NEVER commit to Git!
├── .env.example               # Safe template showing which env variables are needed
├── BACKEND_GUIDE.md           # This documentation file
├── tests/
│   └── api.test.js            # Automated self-tests for models, auth middleware & Express routes
└── src/
    ├── app.js                 # Express app setup (CORS, security headers, compression, route mounting)
    ├── config/
    │   ├── db.js              # Connects Mongoose to MongoDB with connection pooling
    │   └── cloudinary.js      # Configures Cloudinary & streams uploaded image buffers to the cloud
    ├── models/                # ⭐ Database Blueprints (Mongoose Schemas & Models)
    │   ├── Blog.js            # Collection: `blogs`
    │   ├── Service.js         # Collection: `services`
    │   └── VastuContent.js    # Collection: `vastucontents`
    ├── middleware/
    │   ├── adminAuth.js       # Protects POST/PUT/DELETE routes using `x-admin-key`
    │   └── upload.js          # Multer memory-storage filter for local image uploads (max 5MB)
    ├── routes/                # REST API Endpoints
    │   ├── blogRoutes.js      # /api/blogs (list, read by slug, create with file/URL, update, delete)
    │   ├── serviceRoutes.js   # /api/services (list, add service, update price/details, delete)
    │   ├── vastuRoutes.js     # /api/vastu (get & update entire Vastu page content)
    │   └── uploadRoutes.js    # /api/upload (standalone local image -> Cloudinary URL)
    └── utils/
        └── seed.js            # Inserts default blogs, services & Vastu page data if DB is empty
```

---

## 2. Deep Dive: How Mongoose Models & Schemas Work (`src/models/`)

MongoDB is a **NoSQL document database** (it stores JSON-like objects called *documents* inside *collections*, similar to tables in SQL).  
**Mongoose** sits between Node.js and MongoDB and gives you **Schemas** (strict rules) and **Models** (JavaScript classes to query/save data).

### How a Model is Built (Step-by-Step)
1. **Define a `Schema`**: You list every field, its data type (`String`, `Number`, `Boolean`, `Array`, nested objects), whether it is `required`, its `default` value, and `index: true` for fast lookups.
2. **Add `timestamps: true`**: Mongoose automatically manages `createdAt` and `updatedAt` on every document.
3. **Create a `Model`**: `mongoose.model('Blog', blogSchema)` creates a class linked to the `blogs` collection in MongoDB.
4. **Use Model Methods in Routes**:
   - `Blog.find({ published: true }).sort({ createdAt: -1 }).lean()` → Fast read! (`.lean()` returns plain JS objects instead of heavy Mongoose documents, making API responses much faster).
   - `Blog.create({ ... })` → Validates against the schema and saves a new document.
   - `Blog.findByIdAndUpdate(id, updates, { new: true })` → Updates and returns the new document.
   - `Blog.findByIdAndDelete(id)` → Deletes by `_id`.

### Our 3 Collections
1. **`blogs` (`src/models/Blog.js`)**:
   - Stores `title`, `slug` (unique URL name), `category`, `date`, `excerpt`, `content`, `image` (either a Cloudinary URL or a pasted URL), `imagePublicId`, `published`.
   - Indexed on `slug` and `{ published: 1, createdAt: -1 }` for instant loading.
2. **`services` (`src/models/Service.js`)**:
   - Stores `title`, `desc`, `price`, `originalPrice`, `category`, `iconName`, `isActive`, `sortOrder`.
   - Lets the Admin add new services or update prices without touching code.
3. **`vastucontents` (`src/models/VastuContent.js`)**:
   - Stores one master document (`key: "main"`) containing nested sub-schemas for `hero`, `packages`, `services`, `faqs`, `reviews`, `videos`, and `contact`.
   - Lets the Admin edit any text, price (`₹11,000`, `Starts from ₹50,000`), or FAQ on `/vastu-consultation`.

---

## 3. How Local Image Upload to Cloudinary Works

1. In the Admin Panel, you can **either** select an image file from your computer **or** paste an Image URL.
2. If you select a local file, the browser sends `multipart/form-data` to `POST /api/blogs` (or `POST /api/upload`).
3. **Multer** (`src/middleware/upload.js`) validates that it's an image under 5MB and holds it in RAM (`memoryStorage`) — no temp files on Render's ephemeral disk!
4. `uploadBufferToCloudinary` (`src/config/cloudinary.js`) streams that buffer to Cloudinary and gets back `result.secure_url`, which is saved in MongoDB's `image` field.

---

## 4. Running Locally & Self-Testing

```bash
cd /Users/store/astromadhu-backend
npm install
# 1. Add your MONGO_URI and CLOUDINARY_* keys in .env
# 2. Seed initial data (optional, server.js also auto-seeds on first start):
npm run seed
# 3. Run automated self-tests:
npm test
# 4. Start development server:
npm run dev
```

---

## 5. Deploying Backend to Render

1. Push `/Users/store/astromadhu-backend` to a GitHub repository.
2. On **Render.com**, click **New → Web Service** and connect that repo.
3. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add Environment Variables in Render Dashboard:
   - `MONGO_URI`
   - `ADMIN_SECRET`
   - `FRONTEND_URLS` (your Hostinger domain, e.g. `https://astromadhupriya.com`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
5. Once deployed, copy your Render URL (e.g. `https://astromadhu-backend.onrender.com`) and set `NEXT_PUBLIC_API_URL` in your Hostinger Next.js environment!

