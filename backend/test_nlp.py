from nlp import extract_keywords


def test_returns_correct_structure():
    """Each result is a dict with exactly the keys 'word' and 'weight'."""
    text = "machine learning deep learning neural networks data science artificial intelligence"
    results = extract_keywords(text, top_n=5)
    assert isinstance(results, list)
    for item in results:
        assert "word" in item and "weight" in item
        assert len(item) == 2


def test_weights_in_range():
    """All weights are floats between 0.0 and 1.0 inclusive."""
    text = "python python python java java javascript go rust data science machine learning"
    results = extract_keywords(text, top_n=10)
    assert all(0.0 <= item["weight"] <= 1.0 for item in results)


def test_top_word_weight_is_one():
    """The highest-scoring keyword always has weight 1.0 after normalization."""
    text = "dominant dominant dominant dominant word word another small"
    results = extract_keywords(text, top_n=10)
    assert len(results) > 0
    assert results[0]["weight"] == 1.0


def test_sorted_descending():
    """Results are ordered highest-to-lowest weight."""
    text = "apple apple apple banana banana cherry date date date elderberry fig grape grape"
    results = extract_keywords(text, top_n=10)
    weights = [item["weight"] for item in results]
    assert weights == sorted(weights, reverse=True)


def test_respects_top_n():
    """The returned list never exceeds the top_n argument."""
    text = " ".join(["word"] * 5 + ["another"] * 3 + ["third"] * 2 + ["fourth"] + ["fifth"])
    results = extract_keywords(text, top_n=3)
    assert len(results) <= 3


def test_empty_text_returns_empty_list():
    """Empty or whitespace-only input returns [] without raising an exception."""
    assert extract_keywords("", top_n=50) == []


def test_weights_are_floats():
    """'weight' is a Python float and 'word' is a str."""
    text = "test example sample data analytics"
    results = extract_keywords(text, top_n=5)
    for item in results:
        assert isinstance(item["weight"], float)
        assert isinstance(item["word"], str)
