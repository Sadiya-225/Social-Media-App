from keybert import KeyBERT
from collections import Counter

kw_model = KeyBERT()

def extract_keywords(texts, top_n=5):
    """Extract top keywords from a list of texts"""
    if not texts:
        return []
    
    # Combine all texts
    combined = " ".join(texts)
    
    # Extract keywords
    keywords = kw_model.extract_keywords(
        combined, 
        keyphrase_ngram_range=(1, 2),
        stop_words='english',
        top_n=top_n
    )
    
    return [kw[0] for kw in keywords]