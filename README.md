# Yelp Clone - Full Stack Application

A full-stack Yelp clone built with React, Redux, Node.js, Express, and MongoDB. This project implements core Yelp features including restaurant listings, reviews, ordering, and events management.

## 🚀 Features

### For Customers
- **User Authentication** - Register/Login with JWT tokens
- **Restaurant Search** - Search by name, cuisine, location with filters
- **Restaurant Details** - View menu, photos, reviews, location map
- **Online Ordering** - Add dishes to cart, place pickup/delivery orders
- **Reviews & Ratings** - Write reviews with photos, react to others' reviews
- **Events** - Browse and register for restaurant events
- **Favorites** - Save favorite restaurants
- **Order History** - Track order status and history

### For Restaurant Owners
- **Dashboard** - Overview of orders, reviews, and statistics
- **Profile Management** - Update restaurant info, photos, hours
- **Menu Management** - Add, edit, delete dishes with categories
- **Order Management** - View and update order statuses
- **Events Management** - Create and manage restaurant events
- **Review Monitoring** - View and respond to customer reviews

## 🛠️ Tech Stack

### Frontend
- React 19 with Vite
- Redux Toolkit for state management
- React Router DOM v7 for routing
- Axios for API calls
- Leaflet/OpenStreetMap for maps
- CSS3 with Yelp-inspired design

### Backend
- Node.js with Express
- MongoDB with Mongoose ODM
- JWT for authentication
- Multer for file uploads
- bcryptjs for password hashing

## 📁 Project Structure

```
yelp-clone/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/           # Route handlers
│   ├── middleware/            # Auth & upload middleware
│   ├── models/                # Mongoose schemas
│   ├── routes/                # API routes
│   ├── uploads/               # Uploaded images
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/        # Reusable components
    │   ├── pages/             # Page components
    │   ├── store/             # Redux store & slices
    │   ├── utils/             # API utilities
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
touch .env

# Edit .env with your MongoDB URI and JWT secret
# Start development server
npm run dev
```

The API will be running at `http://localhost:5000`

### Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be running at `http://localhost:5173`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Restaurants
- `GET /api/restaurants` - Get all (with search/filters)
- `GET /api/restaurants/:id` - Get single restaurant
- `PUT /api/restaurants/profile` - Update profile

### Dishes
- `GET /api/dishes/restaurant/:id` - Get menu
- `POST /api/dishes` - Create dish
- `PUT /api/dishes/:id` - Update dish
- `DELETE /api/dishes/:id` - Delete dish

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Customer orders
- `GET /api/orders/restaurant-orders` - Restaurant orders
- `PUT /api/orders/:id/status` - Update status

### Reviews
- `GET /api/reviews/restaurant/:id` - Get reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id/react` - React to review

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create event
- `PUT /api/events/:id/register` - Register for event

## 📝 Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/yelp-clone
JWT_SECRET=your-secret-key
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

### More here
https://yashagarwal-portfolio.vercel.app
