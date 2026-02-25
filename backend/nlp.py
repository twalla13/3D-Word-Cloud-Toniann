# Uses TF-IDF to extract keywords from the article text. The top N keywords are returned with their weights normalized to [0, 1] for frontend scaling. The number of keywords to return can be configured with the TOP_N environment variable (default is 50).

# stop_words="english" removes common English words that are not meaningful for keyword extraction. ngram_range=(1, 2) includes both single words and two-word phrases (bigrams) in the analysis. max_features=200 limits the number of features to consider for efficiency.
import os

from sklearn.feature_extraction.text import TfidfVectorizer

TOP_N = int(os.getenv("TOP_N", "50"))


def extract_keywords(text: str, top_n: int = TOP_N) -> list[dict]:
    if not text or not text.strip():
        return []
    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),  # include two-word phrases like "interest rate"
        max_features=200,
    )
    matrix = vectorizer.fit_transform([text])
    scores = list(zip(vectorizer.get_feature_names_out(), matrix.toarray()[0]))
    scores.sort(key=lambda x: x[1], reverse=True)
    top = [(w, s) for w, s in scores[:top_n] if s > 0]

    if not top:
        return []

    max_score = top[0][1]
    # normalize weights to [0, 1] so the frontend can scale word sizes directly
    return [{"word": w, "weight": round(s / max_score, 4)} for w, s in top]
