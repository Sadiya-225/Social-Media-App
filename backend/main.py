from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import Base, Post, Incident, Comment
from sentiment import analyze_sentiment
from spike import detect_spike
from keywords import extract_keywords
from datetime import datetime, timedelta
from collections import defaultdict
import json

Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TRACKED_KEYWORDS = ["brandx", "brand x"]

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/ingest")
def ingest(post: dict, db: Session = Depends(get_db)):
    text = post["text"]

    if not any(k in text.lower() for k in TRACKED_KEYWORDS):
        return {"status": "ignored"}

    sentiment, confidence = analyze_sentiment(text)

    new_post = Post(
        text=text,
        source=post.get("source", "Unknown"),
        keyword="BrandX",
        sentiment=sentiment,
        confidence=confidence
    )
    db.add(new_post)
    db.commit()

    return {"status": "stored", "sentiment": sentiment, "confidence": confidence}

@app.get("/dashboard/summary")
def summary(db: Session = Depends(get_db)):
    posts = db.query(Post).all()

    summary = defaultdict(int)
    timeline = defaultdict(lambda: defaultdict(int))

    for p in posts:
        summary[p.sentiment] += 1
        hour = p.timestamp.strftime("%Y-%m-%d %H:00")
        timeline[hour][p.sentiment] += 1

    return {
        "summary": dict(summary),
        "timeline": {k: dict(v) for k, v in timeline.items()}
    }

@app.get("/dashboard/posts")
def recent_posts(db: Session = Depends(get_db)):
    posts = db.query(Post).order_by(Post.timestamp.desc()).limit(50).all()
    return [
        {
            "id": p.id,
            "text": p.text,
            "sentiment": p.sentiment,
            "confidence": p.confidence,
            "source": p.source,
            "timestamp": p.timestamp.isoformat()
        }
        for p in posts
    ]

@app.get("/dashboard/keywords")
def get_keywords(db: Session = Depends(get_db)):
    """Extract trending keywords from recent negative posts"""
    # Get negative posts from last 24 hours
    cutoff = datetime.utcnow() - timedelta(hours=24)
    negative_posts = db.query(Post).filter(
        Post.sentiment == "negative",
        Post.timestamp >= cutoff
    ).all()
    
    if not negative_posts:
        return {"keywords": []}
    
    texts = [p.text for p in negative_posts]
    keywords = extract_keywords(texts, top_n=10)
    
    return {"keywords": keywords}

@app.get("/incidents")
def get_incidents(db: Session = Depends(get_db)):
    """Get all detected incidents with their details"""
    incidents = db.query(Incident).order_by(Incident.detected_at.desc()).all()
    
    result = []
    for inc in incidents:
        # Get sample posts for this incident
        sample_post_ids = json.loads(inc.sample_posts) if inc.sample_posts else []
        sample_posts = []
        
        for post_id in sample_post_ids[:5]:  # Get up to 5 sample posts
            post = db.query(Post).filter(Post.id == post_id).first()
            if post:
                sample_posts.append({
                    "id": post.id,
                    "text": post.text,
                    "timestamp": post.timestamp.isoformat()
                })
        
        # Get comments
        comments = [
            {
                "id": c.id,
                "user": c.user,
                "comment": c.comment,
                "timestamp": c.timestamp.isoformat()
            }
            for c in inc.comments
        ]
        
        result.append({
            "id": inc.id,
            "detected_at": inc.detected_at.isoformat(),
            "severity": inc.severity,
            "negative_volume": inc.negative_volume,
            "status": inc.status,
            "sample_posts": sample_posts,
            "comments": comments
        })
    
    return result

@app.post("/incidents/detect")
def detect_incidents(db: Session = Depends(get_db)):
    """Manually trigger incident detection"""
    posts = db.query(Post).all()

    hourly_negative = defaultdict(list)
    for p in posts:
        if p.sentiment == "negative":
            hour = p.timestamp.strftime("%Y-%m-%d %H:00")
            hourly_negative[hour].append(p.id)

    # Sort by hour
    sorted_hours = sorted(hourly_negative.keys())
    counts = [len(hourly_negative[h]) for h in sorted_hours]
    
    spike, severity = detect_spike(counts)

    if spike and len(sorted_hours) > 0:
        # Check if we already have an incident for this hour
        last_hour = sorted_hours[-1]
        last_hour_dt = datetime.strptime(last_hour, "%Y-%m-%d %H:00")
        
        existing = db.query(Incident).filter(
            Incident.detected_at >= last_hour_dt,
            Incident.detected_at < last_hour_dt + timedelta(hours=1)
        ).first()
        
        if not existing:
            # Get sample posts from the spike hour
            sample_post_ids = hourly_negative[sorted_hours[-1]][:10]
            
            incident = Incident(
                severity=min(severity, 100),  # Cap severity at 100
                negative_volume=counts[-1],
                sample_posts=json.dumps(sample_post_ids)
            )
            db.add(incident)
            db.commit()
            
            return {
                "status": "spike_detected",
                "severity": severity,
                "negative_volume": counts[-1]
            }

    return {"status": "no_spike"}

@app.post("/incidents/{incident_id}/comment")
def add_comment(incident_id: str, payload: dict, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    c = Comment(
        incident_id=incident_id,
        user=payload.get("user", "Anonymous"),
        comment=payload["comment"]
    )
    db.add(c)
    db.commit()
    
    return {
        "status": "added",
        "comment_id": c.id
    }

@app.post("/incidents/{incident_id}/close")
def close_incident(incident_id: str, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    incident.status = "closed"
    db.commit()
    
    return {"status": "closed"}

@app.get("/")
def root():
    return {"message": "Social Sentiment Monitor API", "status": "running"}