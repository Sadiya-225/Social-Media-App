from textblob import TextBlob

def analyze_sentiment(text):
    """
    Analyze sentiment using TextBlob (rule-based, no model download)
    Returns: (label, confidence_score)
    """
    blob = TextBlob(text)
    polarity = blob.sentiment.polarity  # Range: -1 to 1
    
    # Convert polarity to label
    if polarity > 0.1:
        label = "positive"
    elif polarity < -0.1:
        label = "negative"
    else:
        label = "neutral"
    
    # Convert polarity to confidence score (0-1 range)
    confidence = abs(polarity)
    
    return label, float(confidence)