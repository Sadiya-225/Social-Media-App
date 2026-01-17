from transformers import pipeline

model = pipeline(
    "sentiment-analysis",
    framework="pt"
)

def analyze_sentiment(text):
    result = model(text)[0]
    label = result["label"].lower()
    if "neg" in label:
        label = "negative"
    elif "pos" in label:
        label = "positive"
    else:
        label = "neutral"

    return label, float(result["score"])
