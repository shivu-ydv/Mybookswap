# BookSwap — Campus Textbook Exchange

A MERN capstone for Topic 22. Students list second-hand textbooks for sale or exchange; classmates find books by branch and semester, request a listing, and get notified when a wanted title appears.

## Start locally

Requirements: Node.js 18+ and a MongoDB Atlas database.

1. In `backend`, copy `.env.example` to `.env` if you do not already have a configured `.env`. Add your Atlas connection string and two different long JWT secrets. **Do not commit `.env`.**
2. Install backend dependencies and start the API:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

3. In a second terminal, install and start the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open `http://localhost:5173`. The Vite development server proxies `/api` requests to Express on port 5000.

To add optional demo accounts and listings, run `npm run seed` in `backend`. The seed only adds missing records and never clears the database. Newly created demo accounts use `Password123`:

| Role | Email |
|---|---|
| Admin | `admin@bookswap.com` |
| Student / seller | `riya@bookswap.com` |
| Student / buyer | `aman@bookswap.com` |

## What it does

- Student registration and login with bcrypt password hashing, short-lived access JWTs, rotating refresh JWTs in an httpOnly cookie, logout, and protected sessions.
- Role-based admin dashboard, account suspension, and listing/user/request summary reports.
- Student book listings with title, author, subject, ISBN, branch, semester, condition, sale price or exchange terms, optional image URL, and description.
- Search, filters, sorting, and pagination; a signed-in student's home shelf shows available books for their branch and semester.
- Student-to-student requests with accept, reject, cancel, reserve, complete, sold, and relist states.
- Wanted-title watchlist with in-app alerts when a matching book is listed.
- Responsive React UI, controlled forms, routing, Context API authentication, and protected pages.

## Topic 22 checklist

| Requirement | Implementation |
|---|---|
| MVC backend | `backend/models`, `controllers`, `routes`, `middleware`, `utils` |
| Environment variables | `backend/.env.example`; real `.env` is ignored by Git |
| bcrypt + JWT access/refresh | `models/User.js`, `controllers/authController.js`, `utils/tokens.js` |
| Protected and role-based routes | `middleware/auth.js`, `routes/adminRoutes.js` |
| Mongoose validation and relationships | User, Book, Request, Wishlist, Alert schemas reference related records |
| Aggregation pipeline and indexes | Semester shelf and admin statistics; book text/compound and relationship indexes |
| Central error handling | `middleware/error.js` and `utils/AppError.js` |
| REST API collection | `backend/postman/BookSwap.postman_collection.json` |
| React routing, controlled forms, Context, protected pages | `frontend/src` |
| “Books for my semester” | `GET /api/books/semester` and personalized home section |
| Wishlist match alerts | `utils/matchWishlist.js` and the alerts page |

## API overview

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register`, `/login`, `/refresh`, `/logout` | Public/session |
| GET/PATCH | `/api/auth/me` | Student |
| GET | `/api/books`, `/api/books/:id` | Public |
| GET | `/api/books/semester`, `/api/books/mine` | Student |
| POST/PATCH/DELETE | `/api/books` and `/api/books/:id` | Student; owner for changes |
| PATCH | `/api/books/:id/sold`, `/relist` | Owner |
| POST/GET | `/api/requests`, `/sent`, `/received` | Student |
| PATCH | `/api/requests/:id/accept`, `/reject`, `/cancel` | Request owner/requester |
| GET/POST/DELETE | `/api/wishlist` | Student |
| GET/PATCH | `/api/alerts`, `/read-all`, `/:id/read` | Student |
| GET | `/api/admin/stats`, `/users` | Admin |
| PATCH | `/api/admin/users/:id/block` | Admin |

## Atlas setup notes

- Create a database user and allow your development IP in Atlas Network Access.
- Put the connection string in `backend/.env` as `MONGO_URI`. URL-encode special characters in the password.
- If Node reports `querySrv ECONNREFUSED`, set `DNS_SERVERS=8.8.8.8,1.1.1.1` in `backend/.env` or change the computer's DNS resolver. If the network blocks direct DNS requests too, use Atlas's standard non-SRV `mongodb://` URI from **Connect → Drivers**.
- Generate two distinct secrets with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and use one for each JWT secret.
- In production, set `CLIENT_URL`, use HTTPS, set `NODE_ENV=production`, and configure a secure cookie policy.

The demo seed does not overwrite existing demo-user passwords or delete user data. If a demo account already exists with another password or role, use that account's existing credentials or create an admin explicitly in your database.
