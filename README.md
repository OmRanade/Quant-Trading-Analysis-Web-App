Pairs Trading Analytics Platform

A full-stack real-time pairs trading analytics platform built using FastAPI, MongoDB, and React (Vite).
This system enables real-time market analysis, pairs trading metrics, and alert management using live tick data stored in MongoDB.

🚀 Key Features
🔹 Trading Analytics

Hedge Ratio calculation

Spread computation between trading pairs

Z-Score based deviation analysis

Interval-based analysis (1s, 1m, 5m, 15m, 1h)

🔹 Alerts System

Create alerts based on:

Z-Score

Spread

Store alerts in MongoDB

View triggered alert history

JWT-secured alert creation and access

🔹 Real-Time Data

Live tick data ingestion

MongoDB-backed historical storage

Symbol discovery from database

🔹 Professional Dashboard

Interactive UI built with React

Responsive design for all devices

Clean, modern, production-style layout

🧠 Tech Stack
Backend

FastAPI – High-performance Python API framework

MongoDB – NoSQL database for tick data & alerts

Python – Core analytics & business logic

JWT Authentication – Secure API access

Frontend

React (Vite) – Fast, modern frontend

Axios – API communication

ApexCharts – Data visualization

Lucide Icons – Modern UI icons

CSS (Custom) – Professional responsive styling

📁 Project Structure
pairs-trading-platform/
│
├── backend/
│   ├── app/
│   ├── core/
│   ├── analytics/
│   ├── alerts/
│   ├── requirements.txt
│   ├── main.py
│   └── .env (ignored)
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── .env (ignored)
│
├── .gitignore
├── README.md
└── LICENSE (optional)

⚙️ Installation & Setup
1️⃣ Clone Repository
git clone https://github.com/<your-username>/pairs-trading-platform.git
cd pairs-trading-platform

2️⃣ Backend Setup (FastAPI)
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt


Create .env file:

MONGO_URI=mongodb://localhost:27017
JWT_SECRET=your_secret_key


Run backend:

uvicorn main:app --reload


Backend runs at:

http://127.0.0.1:8000

3️⃣ Frontend Setup (React + Vite)
cd frontend
npm install
npm run dev


Frontend runs at:

http://localhost:5173

🔐 Authentication

JWT-based authentication

Token stored in browser localStorage

Protected routes for alerts & analytics

📡 API Overview
Analytics APIs

GET /analytics/pair

GET /analytics/correlation

GET /analytics/adf

Alerts APIs

POST /alerts/create

GET /alerts/history/{symbol}

Ticks APIs

GET /api/ticks/symbols

GET /api/ticks/latest

📊 Alerts Logic (How Alerts Work)

User creates alert:

{
  "symbol": "BTCUSDT",
  "metric": "zscore",
  "threshold": 2.0
}


Backend stores alert in MongoDB

Analytics engine evaluates metrics

Alert triggers when threshold is crossed

Triggered alerts appear in Alert History

🧪 API Testing

APIs tested using Postman

Authentication tested with JWT tokens

MongoDB verified for persistence

📈 Use Cases

Quantitative trading analysis

Market deviation detection

Automated alerting

Financial analytics dashboards


Please refer the postman testing done for various endpoints of the backend: https://www.postman.com/aviation-participant-55601812/workspace/my-workspace/collection/40282428-11b49c8f-bee2-40f8-a4bc-593bfed76291?action=share&creator=40282428