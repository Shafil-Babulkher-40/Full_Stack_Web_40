# ⚡ ElectroMart – Electrical Products E-Commerce Website

A full-stack MERN (MongoDB, Express, React, Node.js) online store for electrical products.
Built as the Full Stack Web Development Lab mini project (Practicals 6 to 14).

---

## 1. Features

- Responsive React storefront: Home, About, Products, Product Details, Categories, Cart, Checkout, Contact, 404
- Product search, category filter, price filter and price sorting
- Shopping cart saved in `localStorage` (survives refresh) with a live count in the navbar
- Checkout saves real orders in MongoDB (demo: **no payment gateway**)
- Contact form saved in MongoDB, with validation and error/success messages
- User accounts: register, login, logout (passwords hashed with scrypt, signed 7-day login token)
- Admin dashboard: stats, add / edit / delete products, view orders and contact messages
- REST API with validation and correct HTTP status codes (200, 201, 400, 401, 404, 500)
- Public API demo page (JSONPlaceholder) for Practical 7
- Postman collection with automatic tests

## 2. Technologies

| Part | Tools |
|---|---|
| Frontend | React 18 (JavaScript), Vite, React Router DOM, Axios, CSS3 |
| Backend | Node.js, Express.js, cors, dotenv, nodemon |
| Database | MongoDB + Mongoose |
| Tools | VS Code, Postman, MongoDB Compass, Git, GitHub |

## 3. Folder structure

```
electromart/
├── frontend/                 React app (runs on http://localhost:5173)
│   └── src/
│       ├── components/       Navbar, Footer, ProductCard, Loader
│       ├── pages/            Home, About, Products, ProductDetails, Categories,
│       │                     Cart, Checkout, Contact, ApiDemo, AdminDashboard, NotFound
│       ├── context/          CartContext.jsx  (cart state + localStorage)
│       ├── services/         api.js           (all Axios calls)
│       ├── data/             categories.js    (category names, icons, descriptions)
│       ├── utils/            helpers.js       (price format, validation regex)
│       ├── App.jsx  main.jsx  index.css
├── backend/                  Express API (runs on http://localhost:5000)
│   ├── config/               db.js, categories.js
│   ├── models/               Product.js, Order.js, ContactMessage.js
│   ├── controllers/          product, order, contact, admin
│   ├── routes/               product, order, contact, admin
│   ├── middleware/           errorMiddleware.js, authMiddleware.js
│   ├── practice/arrayCrud.js Practical 9: CRUD with a plain array
│   ├── seed.js               adds 20 sample products
│   ├── server.js
│   └── .env.example
├── postman/ElectroMart_API_Collection.json
├── .gitignore
└── README.md
```

## 4. Installation (step by step)

### Requirements
- Node.js 18 or newer (`node -v`)
- MongoDB: either **MongoDB Community Server** installed locally, or a free **MongoDB Atlas** cluster
- Git

### Step 1: Backend

```bash
cd backend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
```

Open `backend/.env` and fill in:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/electromart
CLIENT_URL=http://localhost:5173
ADMIN_PASSWORD=choose_your_own_password
```

Add the sample products, then start the server:

```bash
npm run seed       # inserts 20 products (deletes old products first)
npm run dev        # starts the server with nodemon on port 5000
```

Check it: open http://localhost:5000 – you should see `{"message":"Welcome to the ElectroMart API"}`
and http://localhost:5000/api/products should show product JSON.

### Step 2: Frontend (open a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### MongoDB setup

**Local MongoDB:** install MongoDB Community Server and MongoDB Compass, start the MongoDB service,
and use `MONGO_URI=mongodb://127.0.0.1:27017/electromart`. Compass → connect to
`mongodb://127.0.0.1:27017` → database `electromart`.

**MongoDB Atlas:** create a free cluster → *Database Access*: create a user and password →
*Network Access*: add your IP address → *Connect → Drivers*: copy the connection string, replace
`<password>`, and add `/electromart` before the `?`. Paste it as `MONGO_URI` in `.env`.

> Never upload `.env` to GitHub. It is already listed in `.gitignore`. Only `.env.example` is committed.

## 5. API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/` | Welcome message | – |
| GET | `/api/about` | Website information | – |
| GET | `/api/products` | All products (`?category=Fans&search=led`) | – |
| GET | `/api/products/:id` | One product | – |
| POST | `/api/products` | Add product (201) | Admin |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Delete product | Admin |
| POST | `/api/orders` | Place an order (201) | – |
| GET | `/api/orders` | List orders | Admin |
| POST | `/api/contact` | Save contact message (201) | – |
| GET | `/api/contact` | List contact messages | Admin |
| POST | `/api/admin/login` | Demo admin login → token | – |
| GET | `/api/admin/stats` | Dashboard numbers | Admin |

"Admin" requests need the header `x-admin-token: <token from /api/admin/login>`.

**Status codes used:** 200 OK, 201 Created, 400 invalid input / invalid ID, 401 not logged in as admin,
404 not found, 500 server error.

**Sample product body (POST / PUT):**

```json
{
  "name": "Anchor 6A Switch",
  "description": "Modular 1-way switch with smooth finish.",
  "price": 150,
  "discountPrice": 120,
  "category": "Switches",
  "brand": "Anchor",
  "image": "https://placehold.co/600x600/png",
  "rating": 4.2,
  "stock": 25
}
```

Allowed categories: LED Lights, Fans, Switches, Wires and Cables, Electrical Tools, Circuit Breakers,
MCB and RCCB, Electrical Accessories, Extension Boards, Power Supplies.

## 6. Practical 9: CRUD with an array first

`backend/practice/arrayCrud.js` shows the same five CRUD routes using a normal JavaScript array.
Run `npm run array-demo` (port 5001), test it, then restart it: the data resets. That is the reason
the real project stores products in MongoDB.

## 7. Practical 11: Testing with Postman

1. Start the backend. Open Postman → **Import** → choose `postman/ElectroMart_API_Collection.json`.
2. In the collection, open request **0. Admin Login → Admin login – correct password** and replace
   `YOUR_ADMIN_PASSWORD_FROM_ENV` in the body with the password from your `.env`. Send it.
   The token is saved automatically in the collection variable `adminToken`.
3. Run folder **1. Successful requests** in order (right-click folder → *Run folder*):
   - **GET All Products** → 200 and an array.
   - **POST Add Product** → 201. The new `_id` is saved as `productId`.
   - **GET Single Product** → 200 (uses `{{productId}}`).
   - **PUT Update Product** → 200, name now ends with "(Updated)".
   - **DELETE Product** → 200 with a success message.
4. Run folder **2. Error cases**. Each request name tells you the expected status:
   invalid ID → 400, valid but non-existing ID → 404, empty body → 400, missing fields → 400,
   wrong category → 400, negative price → 400, no admin token → 401, unknown route → 404.
5. Folder **3. Other endpoints** tests welcome, about, contact, orders and stats.

Each request has small test scripts (green ✔ in the *Test Results* tab).
You can also check any result in MongoDB Compass.

## 8. Practical 12: React + Express + MongoDB

- Products on every page come from `GET /api/products` (Axios in `frontend/src/services/api.js`).
- Admin → *Add product / Edit / Delete* call POST / PUT / DELETE on the backend.
- Refresh the page or restart the backend: data stays because it is stored in MongoDB.
- CORS is configured in `server.js` using `CLIENT_URL`.

## 9. Practical 13: Git and GitHub

Run from the `electromart` folder:

```bash
git init
git add .
git commit -m "Initial project setup"
git branch -M main                      # makes sure your main branch is called "main"
git branch
git checkout -b feature/product-management
# ...make a small change, e.g. edit a line in README.md...
git add .
git commit -m "Add product management"
git checkout main
git merge feature/product-management
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Tips: make several small commits with clear messages (e.g. "Add backend models", "Add cart page").
Run `git status` before committing and confirm `.env` and `node_modules` are **not** listed.
Create the empty repository on github.com first, then copy its URL into the `git remote add` command.

## 10. Screenshots

Add your own screenshots to a `screenshots/` folder and link them here:

```
![Home](screenshots/home.png)
![Products](screenshots/products.png)
![Cart](screenshots/cart.png)
![Admin](screenshots/admin.png)
```

## 11. GitHub repository

Repository: `YOUR_GITHUB_REPOSITORY_URL`  
Author: `YOUR NAME` – MCA Semester 1

## 12. Known limitations (honest list)

- **Payments are not implemented.** Checkout only saves the order (demo).
- **Admin login is a demo.** One password from `.env`, token kept in server memory (lost on restart),
  no hashing, no expiry, no user accounts. Use JWT and hashed passwords for a real store.
- **No customer accounts or order tracking**; order status is always "Placed".
- **Newsletter box is front-end only.** It validates the email but does not store it.
- **Products cannot upload image files**; the admin form takes an image URL.
- **Sample product images are placeholders** (placehold.co). Paste real image URLs in the admin form.
- **Testimonials and contact details are sample text.**
- The "Latest articles" page uses JSONPlaceholder text only to practise API calls.

## 13. Final testing checklist

**Backend**
- [ ] `npm run dev` prints "MongoDB connected" and "Server running on http://localhost:5000"
- [ ] `GET /`, `GET /api/about`, `GET /api/products` work in the browser
- [ ] All Postman requests pass (folders 0, 1, 2, 3)
- [ ] Restart the backend: products are still there

**Frontend**
- [ ] Navbar links work; active link is highlighted; hamburger menu works on a narrow window
- [ ] Navbar search opens the Products page with results
- [ ] Products: search, category filter, price filter, sorting, empty result message
- [ ] Stop the backend and reload Products: an error message is shown (not a blank page)
- [ ] Product details show brand, stock, quantity selector and related products
- [ ] Categories page → click a category → only that category's products
- [ ] Add to cart, change quantity, remove item; refresh: cart is still there
- [ ] Checkout: empty/invalid fields show errors; valid form shows "Order placed" and the cart empties
- [ ] Contact: invalid input shows errors; valid submit shows success and saves to MongoDB
- [ ] Latest articles page: loading text, cards, search box
- [ ] Unknown URL (e.g. `/abc`) shows the 404 page with a Home button

**Admin**
- [ ] Wrong password shows an error; correct password opens the dashboard
- [ ] Overview numbers match MongoDB Compass
- [ ] Add, edit and delete a product; changes appear on the public Products page
- [ ] Orders and Messages tabs show the data you submitted

**GitHub**
- [ ] `.env` and `node_modules` are not in the repository
- [ ] Several commits, one feature branch merged into `main`, pushed to GitHub


---

## User accounts (Register / Login / Logout / Admin users)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create account `{ name, email, password }` |
| POST | `/api/auth/login` | public | Log in `{ email, password }` -> `{ token, user }` |
| POST | `/api/auth/logout` | logged in | Invalidates the token |
| GET | `/api/auth/me` | logged in | Current user (restores session on refresh) |
| GET | `/api/admin/users` | admin | List all users |
| DELETE | `/api/admin/users/:id` | admin | Delete a user |

Send the token as `Authorization: Bearer <token>`.

**Making an admin:** set `ADMIN_EMAIL` in `backend/.env`, then register with that email. That account gets the
`admin` role and can open `/admin` and use the **Users** tab. (The old `ADMIN_PASSWORD` login still works too.)
Also set a long random `JWT_SECRET` in `backend/.env` (see `.env.example`). No new npm packages are needed.

Safety rules: an admin cannot delete their own account or the last remaining admin.
