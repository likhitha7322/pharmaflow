# 💊 PharmaFlow – Medicine Inventory Alert Dashboard

A full-stack, production-quality web application for managing pharmacy/hospital medicine inventory with real-time expiry alerts, stock tracking, and auto-generated reorder lists.

---

## 🗂 Project Structure

```
pharmaflow/
├── client/                        # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── AddMedicine.jsx    # Add/Edit medicine modal form
│   │   │   ├── DashboardCards.jsx # Summary stat cards
│   │   │   ├── MedicineTable.jsx  # Main inventory table
│   │   │   └── Navbar.jsx         # Top navigation + dark mode
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx      # Main dashboard page
│   │   │   └── Reorder.jsx        # Reorder list page
│   │   ├── services/
│   │   │   └── api.js             # Axios API service layer
│   │   ├── utils/
│   │   │   └── status.js          # Status/badge/expiry helpers
│   │   ├── App.js                 # Root component + routing
│   │   ├── index.js               # React entry point
│   │   └── index.css              # Tailwind + global styles
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── server/                        # Node.js + Express backend
    ├── models/
    │   └── Medicine.js            # Mongoose schema
    ├── routes/
    │   └── medicineRoutes.js      # Express routes
    ├── controllers/
    │   └── medicineController.js  # Business logic
    ├── app.js                     # Express entry point
    ├── .env                       # Environment variables
    └── package.json
```

---

## ✅ Features

| Feature | Status |
|---|---|
| Add / Edit / Delete medicines | ✅ |
| Status: Expired / Critical / Low / In Stock | ✅ |
| Real-time expiry countdown | ✅ |
| Expiry warning banner (≤ 7 days) | ✅ |
| Dashboard summary cards (6 metrics) | ✅ |
| Search + filter by status & category | ✅ |
| Sortable table columns | ✅ |
| Auto-generated reorder list | ✅ |
| CSV export (inventory + reorder) | ✅ |
| Dark mode toggle (persisted) | ✅ |
| Toast notifications | ✅ |
| Confirm-before-delete | ✅ |
| Responsive layout | ✅ |

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js ≥ 18.x
- npm ≥ 9.x
- MongoDB (local or MongoDB Atlas)

---

### Step 1 – Clone / Open the project

```bash
# Open the pharmaflow/ folder in VS Code
code pharmaflow/
```

---

### Step 2 – MongoDB Setup

#### Option A – Local MongoDB
1. Install MongoDB Community Edition from https://www.mongodb.com/try/download/community
2. Start the MongoDB service:
   ```bash
   # macOS (Homebrew)
   brew services start mongodb-community

   # Ubuntu/Debian
   sudo systemctl start mongod

   # Windows
   net start MongoDB
   ```
3. The default connection string `mongodb://localhost:27017/pharmaflow` is pre-configured.

#### Option B – MongoDB Atlas (Cloud)
1. Go to https://cloud.mongodb.com and create a free cluster.
2. Get your connection string (looks like `mongodb+srv://user:pass@cluster.mongodb.net/pharmaflow`)
3. Paste it into `server/.env` as the `MONGO_URI` value.

---

### Step 3 – Backend Setup

```bash
cd server
npm install
```

Edit `server/.env` if needed:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/pharmaflow
```

Start the backend:
```bash
# Development mode (auto-restart on file changes)
npm run dev

# OR production mode
npm start
```

You should see:
```
✅  MongoDB connected successfully
🚀  PharmaFlow server running on http://localhost:5000
```

**Test the API:**
```bash
curl http://localhost:5000/api/health
# → {"status":"OK","timestamp":"..."}
```

---

### Step 4 – Frontend Setup

Open a **new terminal**:

```bash
cd client
npm install
npm start
```

The app opens at **http://localhost:3000**

> The `"proxy": "http://localhost:5000"` in `client/package.json` forwards all `/api` requests to the backend automatically — no CORS issues in development.

---

### Step 5 – Add Sample Data (Optional)

Run this in your terminal to seed a few medicines via the API:

```bash
# In Stock
curl -X POST http://localhost:5000/api/medicines \
  -H "Content-Type: application/json" \
  -d '{"name":"Amoxicillin 500mg","category":"Antibiotic","quantity":120,"threshold":30,"expiryDate":"2026-09-15","supplier":"MedPlus","batchNumber":"BT-2024-001"}'

# Low Stock
curl -X POST http://localhost:5000/api/medicines \
  -H "Content-Type: application/json" \
  -d '{"name":"Paracetamol 650mg","category":"Analgesic","quantity":18,"threshold":25,"expiryDate":"2026-06-20","supplier":"Sun Pharma","batchNumber":"BT-2024-002"}'

# Critical
curl -X POST http://localhost:5000/api/medicines \
  -H "Content-Type: application/json" \
  -d '{"name":"Metformin 500mg","category":"Diabetes","quantity":4,"threshold":20,"expiryDate":"2026-11-01","supplier":"Cipla","batchNumber":"BT-2024-003"}'

# Expiring Soon
curl -X POST http://localhost:5000/api/medicines \
  -H "Content-Type: application/json" \
  -d '{"name":"Azithromycin 250mg","category":"Antibiotic","quantity":45,"threshold":15,"expiryDate":"2026-04-14","supplier":"Zydus","batchNumber":"BT-2024-004"}'

# Expired
curl -X POST http://localhost:5000/api/medicines \
  -H "Content-Type: application/json" \
  -d '{"name":"Cetirizine 10mg","category":"Respiratory","quantity":60,"threshold":20,"expiryDate":"2025-12-01","supplier":"GSK","batchNumber":"BT-2023-005"}'
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/medicines` | Get all medicines (supports `?search=&category=&status=`) |
| GET | `/api/medicines/:id` | Get medicine by ID |
| POST | `/api/medicines` | Create a new medicine |
| PUT | `/api/medicines/:id` | Update medicine |
| DELETE | `/api/medicines/:id` | Delete medicine |
| GET | `/api/medicines/stats/summary` | Dashboard statistics |
| GET | `/api/medicines/reorder/list` | Auto-generated reorder list |
| GET | `/api/health` | Health check |

### Medicine Schema
```json
{
  "name": "Amoxicillin 500mg",
  "category": "Antibiotic",
  "quantity": 120,
  "threshold": 30,
  "expiryDate": "2026-09-15",
  "supplier": "MedPlus",
  "batchNumber": "BT-2024-001",
  "location": "Shelf A3"
}
```

---

## 🏗 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6 |
| Styling | Tailwind CSS 3, DM Sans font |
| HTTP | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Dev Tools | Nodemon, Create React App |

---

## 🎨 Color-coded Status System

| Status | Condition | Color |
|---|---|---|
| ✅ In Stock | qty > threshold & not expired | Green |
| ⚠️ Low | qty ≤ threshold | Amber |
| 🔴 Critical | qty ≤ 5 | Orange |
| ❌ Expired | expiryDate < today | Red |

---

## 🛠 VS Code Tips

- Install the **ES7+ React/Redux/React-Native snippets** extension
- Install **Tailwind CSS IntelliSense** for CSS class autocomplete
- Use the integrated terminal to run both `server` and `client` in split panes

---

## 📦 All npm Commands

```bash
# Backend
cd server
npm install          # Install dependencies
npm run dev          # Start with nodemon (dev)
npm start            # Start normally (prod)

# Frontend
cd client
npm install          # Install dependencies
npm start            # Start dev server (port 3000)
npm run build        # Production build
```

---

*Built with ❤️ — PharmaFlow v1.0.0*
