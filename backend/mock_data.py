import requests
import random
import time
from datetime import datetime

# Diverse mock posts
POSTS = [
    # Positive
    "BrandX new update is amazing! Love it!",
    "Just got my BrandX product, quality is top-notch!",
    "BrandX customer support solved my issue in minutes. Impressed!",
    "Brand X keeps getting better with each release",
    "Highly recommend BrandX to anyone looking for quality",
    
    # Neutral
    "Just tried Brand X, pretty average experience",
    "BrandX has some good features and some not so good",
    "Thinking about switching to BrandX, anyone have experience?",
    "BrandX works as advertised, nothing special",
    "Brand X is okay for the price point",
    
    # Negative
    "BrandX customer service is terrible, been waiting for days",
    "BrandX app keeps crashing, very frustrated!",
    "Brand X quality has really gone downhill lately",
    "Disappointed with BrandX latest update, broken features",
    "BrandX pricing is ridiculous for what you get",
    "Just had the worst experience with Brand X support",
    "BrandX product broke after one week, waste of money",
    "Buggy BrandX app is driving me crazy",
    "BrandX false advertising, product doesn't match description",
    "Never buying from Brand X again, terrible quality",
]

SOURCES = ["Twitter", "Reddit", "Facebook", "Instagram"]

def generate_posts(count=50, url="http://localhost:8000/ingest"):
    print(f"Generating {count} mock posts...")
    
    for i in range(count):
        post = {
            "text": random.choice(POSTS),
            "source": random.choice(SOURCES)
        }
        
        try:
            response = requests.post(url, json=post)
            status = response.json().get("status")
            sentiment = response.json().get("sentiment", "N/A")
            print(f"Post {i+1}/{count}: {status} - {sentiment}")
        except Exception as e:
            print(f"Error posting {i+1}: {e}")
        
        time.sleep(0.3)  # Small delay to simulate real-time
    
    print("\n✅ Mock data generation complete!")
    
    # Trigger incident detection
    try:
        response = requests.post(f"{url.replace('/ingest', '')}/incidents/detect")
        print(f"Incident detection: {response.json()}")
    except Exception as e:
        print(f"Error detecting incidents: {e}")

if __name__ == "__main__":
    generate_posts(60)