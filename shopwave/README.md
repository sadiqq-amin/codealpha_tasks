# 🌊 CodeAlpha(Shopewave) — Full-Stack E-Commerce

A complete, production-ready e-commerce platform built with **Node.js + Express + MongoDB** backend and a pure HTML/CSS/JS frontend.

---

## ✨ Features

- 🛍️ Product listing, filtering, sorting & search
- 📦 Product detail pages with reviews & ratings  
- 🛒 Shopping cart (add, remove, update quantity)
- 💳 Full checkout flow with order processing
- 👤 User registration & login (JWT auth)
- 📋 Order history & tracking
- 🌱 Database seeder with 12 sample products
- 📱 Fully responsive design
- 🎨 Beautiful UI with animations

---

## 🛠️ Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript     |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB + Mongoose ODM              |
| Auth       | JWT (JSON Web Tokens) + bcryptjs    |
| Styling    | Custom CSS with CSS Variables       |
| Fonts      | Fraunces (display) + DM Sans (body) |

---

## 📁 Project Structure

```
shopwave/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   └── productController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── cart.js
│   │   ├── orders.js
│   │   └── products.js
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── css/
│   │   └── main.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── cart.js
│   │   └── components.js
│   ├── pages/
│   │   ├── auth.html
│   │   ├── cart.html
│   │   ├── checkout.html
│   │   ├── orders.html
│   │   ├── product.html
│   │   └── shop.html
│   └── index.html
├── .env
├── package.json
└── README.md
```

---

## 🚀 Setup & Run in VS Code

### Prerequisites

Make sure these are installed on your machine:

1. **Node.js** (v18+) — https://nodejs.org
2. **MongoDB** — Choose one:
   - **Local:** Install MongoDB Community Edition → https://www.mongodb.com/try/download/community
   - **Cloud (easier):** Create a free cluster at https://www.mongodb.com/atlas → get connection string

### Step 1 — Open the project in VS Code

```bash
# If you downloaded the ZIP, extract it first, then:
cd shopwave
code .
```

### Step 2 — Configure environment

Open `.env` in the project root. If using MongoDB Atlas, replace the MONGO_URI:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

### Step 3 — Install dependencies

Open the VS Code terminal (`Ctrl+\``) and run:

```bash
npm install
```

### Step 4 — Start MongoDB (if local)

```bash
# macOS/Linux
mongod

# Windows — run MongoDB service or:
"C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"
```

### Step 5 — Seed the database

```bash
npm run seed
```

You should see:
```
✅ Connected to MongoDB
🗑️  Cleared existing data
✅ Seeded 12 products
✅ Seeded users:
   Admin → admin@shopwave.com / admin123
   User  → jane@example.com / user123
🎉 Database seeded successfully!
```

### Step 6 — Start the server

```bash
# Development (auto-restarts on file changes)
npm run dev

# Or production
npm start
```

### Step 7 — Open the app

Visit **http://localhost:5000** in your browser 🎉

---

## 🔑 Demo Accounts

| Role  | Email                   | Password  |
|-------|-------------------------|-----------|
| User  | jane@example.com        | user123   |
| Admin | admin@shopwave.com      | admin123  |

---

## 🔗 API Endpoints

### Auth
| Method | Endpoint              | Description           |
|--------|-----------------------|-----------------------|
| POST   | /api/auth/register    | Register new user     |
| POST   | /api/auth/login       | Login & get token     |
| GET    | /api/auth/profile     | Get user profile 🔒   |
| PUT    | /api/auth/profile     | Update profile 🔒     |

### Products
| Method | Endpoint                     | Description             |
|--------|------------------------------|-------------------------|
| GET    | /api/products                | List products (filters) |
| GET    | /api/products/:id            | Get single product      |
| GET    | /api/products/categories     | List all categories     |
| POST   | /api/products/:id/reviews    | Add review 🔒           |
| POST   | /api/products                | Create product 🔑 Admin |
| PUT    | /api/products/:id            | Update product 🔑 Admin |
| DELETE | /api/products/:id            | Delete product 🔑 Admin |

### Cart
| Method | Endpoint              | Description           |
|--------|-----------------------|-----------------------|
| GET    | /api/cart             | Get cart 🔒           |
| POST   | /api/cart             | Add to cart 🔒        |
| PUT    | /api/cart/:itemId     | Update item qty 🔒    |
| DELETE | /api/cart/:itemId     | Remove item 🔒        |
| DELETE | /api/cart/clear       | Clear cart 🔒         |

### Orders
| Method | Endpoint              | Description           |
|--------|-----------------------|-----------------------|
| POST   | /api/orders           | Place order 🔒        |
| GET    | /api/orders/mine      | My orders 🔒          |
| GET    | /api/orders/:id       | Order details 🔒      |
| GET    | /api/orders           | All orders 🔑 Admin   |
| PUT    | /api/orders/:id/status| Update status 🔑 Admin|

🔒 = Requires login  |  🔑 = Admin only

---

## 💡 Query Parameters (GET /api/products)

| Param    | Values                                      | Example                |
|----------|---------------------------------------------|------------------------|
| category | Any category name or "all"                  | ?category=Electronics  |
| search   | Any text                                    | ?search=headphones     |
| sort     | newest, price-asc, price-desc, rating, popular | ?sort=price-asc    |
| page     | Number (default: 1)                         | ?page=2                |
| limit    | Number (default: 12)                        | ?limit=8               |
| featured | true                                        | ?featured=true         |

---

## 🎨 Customization

- **Colors:** Edit CSS variables in `frontend/css/main.css` under `:root`
- **Products:** Edit `backend/seed.js` and re-run `npm run seed`
- **Port:** Change `PORT` in `.env`

---

## 📝 VS Code Extensions Recommended

- **REST Client** — test API endpoints directly in VS Code
- **MongoDB for VS Code** — browse your database
- **Prettier** — code formatting
- **ESLint** — code linting

---

Happy shopping! 🛍️
