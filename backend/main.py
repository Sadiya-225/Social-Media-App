from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from database import SessionLocal, engine
from models import Base, Post, Incident, Comment
from sentiment import analyze_sentiment
from spike import detect_spike
from datetime import datetime
from collections import defaultdict

Base.metadata.create_all(bind=engine)

app = FastAPI()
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
        source=post["source"],
        keyword="BrandX",
        sentiment=sentiment,
        confidence=confidence
    )
    db.add(new_post)
    db.commit()

    return {"status": "stored", "sentiment": sentiment}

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
        "summary": summary,
        "timeline": timeline
    }

@app.get("/dashboard/posts")
def recent_posts(db: Session = Depends(get_db)):
    return db.query(Post).order_by(Post.timestamp.desc()).limit(20).all()

@app.get("/incidents")
def incidents(db: Session = Depends(get_db)):
    posts = db.query(Post).all()

    hourly_negative = defaultdict(int)
    for p in posts:
        if p.sentiment == "negative":
            hour = p.timestamp.strftime("%Y-%m-%d %H:00")
            hourly_negative[hour] += 1

    counts = list(hourly_negative.values())
    spike, severity = detect_spike(counts)

    if spike:
        incident = Incident(
            severity=severity,
            negative_volume=counts[-1]
        )
        db.add(incident)
        db.commit()

    return db.query(Incident).all()

@app.post("/incidents/{incident_id}/comment")
def comment(incident_id: str, payload: dict, db: Session = Depends(get_db)):
    c = Comment(
        incident_id=incident_id,
        user=payload["user"],
        comment=payload["comment"]
    )
    db.add(c)
    db.commit()
    return {"status": "added"}
