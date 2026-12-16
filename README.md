# Library & Book Rental Management System

A full-stack web application developed using the MERN stack with TypeScript. The system allows users to browse books, search and filter the catalogue, manage a shopping cart, rent books, and view their rental history.

## 1. Technologies Used

### Frontend
- React.js
- TypeScript
- Vite
- React Router DOM
- Axios
- CSS

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Multer
- MongoDB GridFS
- Nodemailer

## 2. Main Features

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Browse the book catalogue.
- Search books by title, author, and description.
- Filter books by category, format, and availability.
- Paginated book listings.
- View individual book details.
- Upload and retrieve book cover images using MongoDB GridFS.
- Add books to the shopping cart.
- Update quantities and remove cart items.
- Select different book formats.
- Mock rental checkout.
- Automatic rental fee calculation.
- Automatic due date calculation (14 days).
- Update available book quantities after checkout.
- View rental order history.
- Send rental confirmation emails using Nodemailer.

## 3. Project Structure

```text
library-rental-management/
│
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   ├── api.ts
│   │   └── main.tsx
│   ├── .env
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
├── .gitignore
└── README.md
```

## 4. Prerequisites

Install the following software before running the application:

- Node.js (v22 or compatible LTS version)
- npm
- Git
- Visual Studio Code or another code editor
- MongoDB Atlas account

MongoDB Atlas is used as the cloud database, so a local MongoDB installation is not required.

## 5. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
```

Navigate to the project directory:

```bash
cd library-rental-management
```

### Step 2: Backend Setup

Navigate to the server directory:

```bash
cd server
```

Install the backend dependencies:

```bash
npm install
```

### Step 3: Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

Add the following configuration:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
```

**Environment variable descriptions:**

- `PORT`: Port used by the Express server.
- `MONGODB_URI`: MongoDB Atlas connection string.
- `JWT_SECRET`: Secret key used to sign authentication tokens.
- `EMAIL_USER`: Gmail address used to send rental confirmation emails.
- `EMAIL_PASS`: Gmail App Password used for SMTP authentication.

Replace the example values with your own credentials. Never commit your `.env` file to GitHub.

### Step 4: Seed the Database

The project includes a seed script to populate the database with sample books.

From the `server` directory, run:

```bash
npm run seed:books
```

The script inserts 20 sample books across four categories:

- Fiction
- Non-Fiction
- Academic
- Comics

### Step 5: Start the Backend Server

Run:

```bash
npm run dev
```

The backend server should start at:

```text
http://localhost:5000
```

Check the API health endpoint:

```text
http://localhost:5000/api/health
```

### Step 6: Frontend Setup

Open a second terminal and navigate to the client directory:

```bash
cd client
```

Install the frontend dependencies:

```bash
npm install
```

### Step 7: Configure Frontend Environment Variables

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 8: Start the Frontend Application

Run:

```bash
npm run dev
```

The frontend application should be available at:

```text
http://localhost:5173
```

Open this URL in your browser to use the application.

## 6. Running the Application

Both servers must be running simultaneously.

| Application | Command | URL |
|---|---|---|
| Backend | `npm run dev` (inside server) | http://localhost:5000 |
| Frontend | `npm run dev` (inside client) | http://localhost:5173 |

## 7. API Endpoints

All endpoints use the base URL:

```text
http://localhost:5000/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Log in |
| GET | `/auth/profile` | Retrieve protected user profile |

### Books

| Method | Endpoint | Description |
|---|---|---|
| GET | `/books` | Retrieve books with pagination and filters |
| GET | `/books/:id` | Retrieve a book by ID |

Supported catalogue query parameters include:

- `page`
- `limit`
- `search`
- `category`
- `format`
- `available`

### Images

| Method | Endpoint | Description |
|---|---|---|
| POST | `/images/upload` | Upload a book cover |
| GET | `/images/:id` | Retrieve an uploaded image |

### Shopping Cart

These endpoints require JWT authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/cart` | Retrieve the user's cart |
| POST | `/cart/add` | Add a book to the cart |
| PUT | `/cart/update/:itemId` | Update cart item quantity |
| DELETE | `/cart/remove/:itemId` | Remove an item from the cart |

### Rental Orders

These endpoints require JWT authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/orders/checkout` | Complete a rental checkout |
| GET | `/orders/my-orders` | Retrieve the user's rental history |

## 8. Rental Configuration

The application uses sample rental fees based on the selected book format.

| Book Format | Rental Fee |
|---|---:|
| Hardcover | LKR 500 |
| Paperback | LKR 350 |
| E-Book | LKR 200 |

The default rental duration is 14 days.

These values are configured in the backend rental configuration file and can be adjusted as required.

## 9. Authentication and Security

- User passwords are hashed using bcryptjs before being stored.
- JWT tokens are used to authenticate protected API requests.
- Protected routes require a valid Bearer token.
- Environment variables are used to store sensitive configuration.
- The `.env` files should be excluded from version control.

## 10. Build the Application

### Backend Build

From the `server` directory:

```bash
npm run build
```

### Frontend Build

From the `client` directory:

```bash
npm run build
```

The production frontend build will be generated in the `client/dist` directory.

## 11. Important Notes

- MongoDB Atlas must be accessible for the backend to connect successfully.
- Configure valid Gmail SMTP credentials if rental confirmation emails are required.
- The checkout process is a mock rental checkout; no real payment gateway is integrated.
- The application uses sample book records populated through the seed script.
- Do not upload `.env` files or expose database credentials, JWT secrets, or email passwords in a public repository.

## 12. Author

**Project:** Library & Book Rental Management System

**Technology Stack:** MERN Stack with TypeScript

**Purpose:** Full-stack software development project demonstrating frontend development, REST API integration, database management, authentication, and rental management functionality.
