from sqlalchemy import Column, String, DateTime, Float, Integer, Enum, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from database import Base

class Post(Base):
    __tablename__ = "posts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    text = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)
    source = Column(String)
    keyword = Column(String)
    sentiment = Column(String)
    confidence = Column(Float)

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    detected_at = Column(DateTime, default=datetime.utcnow)
    severity = Column(Integer)
    negative_volume = Column(Integer)
    status = Column(String, default="open")

    comments = relationship("Comment", back_populates="incident")

class Comment(Base):
    __tablename__ = "comments"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    incident_id = Column(String, ForeignKey("incidents.id"))
    user = Column(String)
    comment = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

    incident = relationship("Incident", back_populates="comments")
