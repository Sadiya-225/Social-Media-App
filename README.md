# 🔍 Social Sentiment Monitor

A real-time AI-powered social media sentiment analysis dashboard for tracking brand perception. Monitor customer sentiment, detect negative spikes, and manage incidents with an intuitive web interface.

![Dashboard Preview](https://via.placeholder.com/800x400?text=Social+Sentiment+Monitor+Dashboard)

## ✨ Features

### Core Capabilities
- **📊 Real-time Sentiment Analysis** - Automatically analyzes social media posts mentioning your brand using AI
- **📈 Interactive Dashboard** - Visualize sentiment trends with beautiful charts and statistics
- **🚨 Incident Detection** - Automatically detects spikes in negative sentiment
- **🏷️ Keyword Extraction** - Identifies trending topics from negative posts
- **💬 Incident Management** - Add comments, track status, and collaborate with your team
- **🔄 Auto-refresh** - Data updates automatically every 5 seconds

### Sentiment Categories
- 😊 **Positive** - Favorable sentiment with confidence scoring
- 😐 **Neutral** - Average or mixed sentiment
- 😞 **Negative** - Unfavorable sentiment requiring attention

## 🏗️ Architecture

```
Social-Media-App/
├── backend/                 # FastAPI Backend
│   ├── main.py             # API endpoints & application logic
│   ├── models.py           # SQLAlchemy database models
│   ├── database.py         # Database configuration
│   ├── sentiment.py        # TextBlob sentiment analysis
│   ├── keywords.py         # KeyBERT keyword extraction
│   ├── spike.py            # Anomaly detection algorithm
│   ├── mock_data.py        # Test data generator
│   └── sentiment.db        # SQLite database (auto-created)
│
└── frontend/               # React Frontend
    ├── src/
    │   ├── App.js          # Main application wrapper
    │   ├── Dashboard.js    # Dashboard component
    │   └── api.js          # API client configuration
    ├── public/
    └── package.json
```

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **FastAPI** | Modern Python web framework for APIs |
| **SQLAlchemy** | SQL toolkit and ORM |
| **SQLite** | Lightweight database |
| **TextBlob** | Rule-based sentiment analysis |
| **KeyBERT** | Keyword extraction using BERT |
| **Uvicorn** | ASGI server |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 19** | UI component library |
| **Recharts** | Beautiful React charting library |
| **Axios** | HTTP client for API calls |
| **CSS3** | Modern styling with gradients & effects |

## 🚀 Getting Started

### Prerequisites
- **Python 3.8+** with pip
- **Node.js 18+** with npm

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install fastapi uvicorn sqlalchemy textblob keybert python-multipart
```

4. Initialize the database:
```bash
python -c "from database import engine, Base; Base.metadata.create_all(bind=engine)"
```

5. Start the backend server:
```bash
uvicorn main:app --reload
```
Backend will run at: **http://localhost:8000**

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```
Frontend will run at: **http://localhost:3000**

## 📡 API Endpoints

### Posts Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ingest` | Ingest a new social media post |
| GET | `/dashboard/posts` | Get recent posts (last 50) |
| GET | `/dashboard/summary` | Get sentiment statistics |
| GET | `/dashboard/keywords` | Extract trending keywords |

### Incident Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/incidents/detect` | Trigger incident detection |
| GET | `/incidents` | Get all incidents |
| POST | `/incidents/{id}/comment` | Add comment to incident |
| POST | `/incidents/{id}/close` | Close an incident |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |

### API Request/Response Examples

#### Ingest a Post
```bash
curl -X POST http://localhost:8000/ingest \
  -H "Content-Type: application/json" \
  -d '{"text": "BrandX customer service is amazing!", "source": "Twitter"}'
```

**Response:**
```json
{
  "status": "stored",
  "sentiment": "positive",
  "confidence": 0.85
}
```

#### Get Dashboard Summary
```bash
curl http://localhost:8000/dashboard/summary
```

**Response:**
```json
{
  "summary": {
    "positive": 25,
    "neutral": 15,
    "negative": 10
  },
  "timeline": {
    "2024-01-15 10:00": {"positive": 5, "neutral": 3, "negative": 2},
    "2024-01-15 11:00": {"positive": 8, "neutral": 2, "negative": 4}
  }
}
```

## 🎮 Usage Guide

### 1. Start the Application

**Terminal 1 (Backend):**
```bash
cd backend
uvicorn main:app --reload
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```

### 2. Open the Dashboard

Navigate to **http://localhost:3000** in your browser.

### 3. Add Test Data

Use the built-in mock data generator to test the system:

```bash
cd backend
python mock_data.py
```

This will:
- Generate 60 mock social media posts
- Automatically analyze their sentiment
- Trigger incident detection
- Populate the dashboard with sample data

### 4. Manual Post Ingestion

Use the dashboard's "Ingest New Post" form to add posts mentioning "BrandX" or "brand x" (case-insensitive). Posts without these keywords are automatically ignored.

### 5. Incident Detection

The system automatically detects spikes in negative sentiment:
- Triggers when negative post count exceeds 2x the average
- Calculates severity based on spike magnitude
- Creates incidents with sample posts for review

Manual detection can also be triggered via the dashboard button.

## 🔧 Configuration

### Tracked Keywords
Modify `TRACKED_KEYWORDS` in `backend/main.py`:

```python
TRACKED_KEYWORDS = ["brandx", "brand x", "yourbrand"]
```

### Spike Detection Threshold
Adjust sensitivity in `backend/spike.py`:

```python
NEGATIVE_THRESHOLD_MULTIPLIER = 2.0  # Increase for less sensitivity
```

### CORS Settings
Update allowed origins in `backend/main.py` for production:

```python
allow_origins=["http://localhost:3000", "https://yourdomain.com"]
```

## 📊 Database Schema

### Posts Table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| text | String | Post content |
| timestamp | DateTime | Creation time |
| source | String | Social platform |
| keyword | String | Trigger keyword |
| sentiment | String | positive/neutral/negative |
| confidence | Float | Confidence score (0-1) |

### Incidents Table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| detected_at | DateTime | Detection time |
| severity | Integer | 0-100 severity score |
| negative_volume | Integer | Negative post count |
| status | String | open/closed |
| sample_posts | JSON | Array of post IDs |

### Comments Table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| incident_id | UUID | Foreign key |
| user | String | Comment author |
| comment | String | Comment text |
| timestamp | DateTime | Creation time |

## 🧪 Testing

### Run Backend Tests
```bash
cd backend
python -m pytest
```

### Generate Mock Data
```bash
cd backend
python mock_data.py
```

This creates diverse test data including:
- 20 positive posts
- 10 neutral posts  
- 20 negative posts
- Automatic incident detection

## 🔒 Security Considerations

- **Development Mode**: CORS enabled for localhost:3000 only
- **Database**: SQLite with file-based storage (not for production)
- **Input Validation**: Basic validation on API endpoints
- **Authentication**: Not implemented (add for production)

## 📈 Production Deployment

### Backend
```bash
cd backend
pip install gunicorn
gunicorn -k uvicorn.workers.UvicornWorker main:app --bind 0.0.0.0:8000
```

### Frontend
```bash
cd frontend
npm run build
# Serve the build/ folder with nginx or similar
```

### Recommendations
- Replace SQLite with PostgreSQL
- Add authentication and authorization
- Implement rate limiting
- Set up monitoring and logging
- Use environment variables for secrets

## 📝 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For questions or issues, please open a GitHub issue or contact the development team.

---

**Built with ❤️ for social media monitoring**

