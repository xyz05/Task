# Smart Resource System

A full-stack predictive resource management system with AI insights.

## Project Structure
- `/client`: React (Vite) frontend with Tailwind CSS and Chart.js.
- `/server`: Node.js (Express) backend with MongoDB (Mongoose) and JWT.
- `/ai-service`: FastAPI service for resource demand prediction (scikit-learn) and Gemini AI analysis.

## Setup Instructions

### 1. Backend (/server)
```bash
cd server
npm install
# Update .env with your MongoDB URI and API Key
npm start
```

### 2. frontend (/client)
```bash
cd client
npm install
npm run dev
```

### 3. AI Service (/ai-service)
```bash
cd ai-service
# Requires Python 3.12+
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

## AI Features
- **Predictive Modeling**: Uses Linear Regression to forecast future resource demand based on historical usage.
- **Intelligent Insights**: Integrated with Google Gemini for context-aware resource analysis.
