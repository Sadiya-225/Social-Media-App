from statistics import mean

NEGATIVE_THRESHOLD_MULTIPLIER = 2.0

def detect_spike(recent_counts):
    if len(recent_counts) < 5:
        return False, 0

    avg = mean(recent_counts[:-1])
    current = recent_counts[-1]

    if avg > 0 and current > avg * NEGATIVE_THRESHOLD_MULTIPLIER:
        severity = int((current / avg) * 10)
        return True, severity

    return False, 0
