# Bus Tracking System

A complete web application that predicts bus locations using predefined routes, schedules, and interpolation algorithms **without requiring GPS hardware**. Built with HTML/CSS/JavaScript frontend and Next.js API backend.

## 🚌 Features

- **Predictive Tracking**: Real-time bus position prediction based on schedule and route polylines
- **Role-based Access**: Student and Admin user roles with different permissions
- **Live Map**: Interactive Leaflet map showing routes, stops, and predicted bus positions
- **Manual Updates**: Admin can post delays and position corrections
- **My Stop**: Students can select their stop and view next 3 buses with ETAs

## 🛠 Tech Stack

- **Frontend**: HTML, CSS, JavaScript with Leaflet.js
- **Backend**: Next.js API Routes, Node.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT with bcrypt password hashing

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+
- Supabase account (free tier works)

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Supabase
1. Create a new project at [supabase.com](https://supabase.com)
2. Get your project URL and API keys from Settings > API
3. Update `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
JWT_SECRET=your_random_jwt_secret_key
```

### 3. Initialize Database
```bash
npm run seed
```

### 4. Start the Application

**Option 1: Next.js Server (Recommended)**
```bash
npm run dev
```
Visit http://localhost:3000

**Option 2: Separate Frontend/Backend**
```bash
# Terminal 1: Start API server
npm run dev

# Terminal 2: Serve HTML files
npm run serve-html
```
- APIs: http://localhost:3000/api/*
- HTML UI: http://localhost:3001

## 📁 Project Structure

```
├── lib/                    # Backend utilities
│   ├── auth.js            # Authentication functions
│   ├── prediction.js      # Bus position prediction algorithm
│   └── supabase.js        # Database connection
├── pages/api/             # Next.js API routes
│   ├── auth/              # Login/register endpoints
│   ├── trips/             # Trip management APIs
│   ├── routes.js          # Route data API
│   └── trips.js           # Trip listing API
├── public/                # HTML frontend
│   ├── js/                # JavaScript modules
│   ├── *.html             # HTML pages
│   └── styles.css         # CSS styling
└── scripts/               # Utility scripts
    ├── seed.js            # Database setup
    └── simulate.js        # Position simulation
```

## 🎯 API Endpoints

- `GET /api/routes` - List all routes with polylines and stops
- `GET /api/trips?date=YYYY-MM-DD` - Get scheduled trips
- `GET /api/trips/:id/predicted-position` - Get predicted bus position
- `POST /api/trips/:id/manual-update` - Post delay or position update (admin only)
- `POST /api/auth/register` & `POST /api/auth/login` - Authentication

## 🧮 Prediction Algorithm

The system predicts bus positions using:

1. **Time Calculation**: Convert current time to minutes since midnight (Asia/Kolkata)
2. **Schedule Matching**: Find current segment between two stops
3. **Delay Application**: Apply manual delays from admin updates
4. **Progress Ratio**: Calculate time-based progress within segment (0-1)
5. **Polyline Interpolation**: Map progress to geographic coordinates using Haversine formula

## 🎮 Usage Guide

### For Students
1. **Register/Login**: Create account with student role
2. **View Map**: See live bus positions on interactive map
3. **My Stop**: Select your stop to see next 3 buses with ETAs

### For Admins
1. **Register/Login**: Create account with admin role
2. **Create Trips**: Generate new trips for existing routes
3. **Update Delays**: Post manual delays that affect all predictions

## 🧪 Testing & Simulation

### Run Simulation
```bash
npm run simulate
```

This simulates bus movement and shows predicted positions with status changes.

### Sample Data
The system includes realistic Bangalore route data:
- **Route**: MG Road → Brigade Road → Commercial Street → Shivaji Nagar → Cantonment
- **Schedule**: 8:00 AM - 8:20 AM (5-minute intervals)

## 📱 Pages

- **index.html** - Main map with live bus tracking
- **login.html** - User authentication
- **register.html** - User registration with role selection
- **my-stop.html** - Student ETA view
- **admin.html** - Admin panel for trip management

## 🔧 Development

The application uses:
- **Vanilla JavaScript** for frontend interactions
- **Leaflet.js** for interactive maps
- **CSS Grid** for responsive layouts
- **localStorage** for client-side authentication
- **Fetch API** for backend communication

## 📄 License

MIT License - feel free to use for educational or commercial projects.