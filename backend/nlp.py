import os

from sklearn.feature_extraction.text import TfidfVectorizer

TOP_N = int(os.getenv("TOP_N", "50"))


def extract_keywords(text: str, top_n: int = TOP_N) -> list[dict]:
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
