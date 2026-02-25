from unittest.mock import AsyncMock, MagicMock, patch

import httpx
import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_invalid_url_returns_422():
    """A non-URL string is rejected by Pydantic with 422 before the handler runs."""
    response = client.post("/analyze", json={"url": "not-a-url"})
    assert response.status_code == 422


def test_missing_url_field_returns_422():
    """A request body with no 'url' key fails Pydantic validation with 422."""
    response = client.post("/analyze", json={})
    assert response.status_code == 422


def _make_mock_client(text: str | None, status_error: httpx.HTTPStatusError | None = None):
    """Build a mock httpx.AsyncClient context manager."""
    mock_response = MagicMock()
    mock_response.text = "<html></html>"
    mock_response.raise_for_status = MagicMock()

    mock_session = AsyncMock()
    if status_error:
        mock_session.get = AsyncMock(side_effect=status_error)
    else:
        mock_session.get = AsyncMock(return_value=mock_response)

    mock_cls = MagicMock()
    mock_cls.return_value.__aenter__ = AsyncMock(return_value=mock_session)
    mock_cls.return_value.__aexit__ = AsyncMock(return_value=False)
    return mock_cls, text


def test_fetch_failure_returns_400():
    """An upstream 4xx/5xx surfaces as 400 with the status code in the detail message."""
    upstream = MagicMock()
    upstream.status_code = 404
    error = httpx.HTTPStatusError("Not Found", request=MagicMock(), response=upstream)
    mock_cls, _ = _make_mock_client(None, status_error=error)

    with patch("extractor.httpx.AsyncClient", mock_cls):
        response = client.post("/analyze", json={"url": "https://example.com/missing"})

    assert response.status_code == 400
    assert "Failed to fetch article" in response.json()["detail"]


def test_empty_text_returns_422():
    """A page with no extractable article text returns 422 'No readable text found'."""
    mock_cls, _ = _make_mock_client("")

    with patch("extractor.httpx.AsyncClient", mock_cls), \
         patch("extractor.trafilatura.extract", return_value=""):
        response = client.post("/analyze", json={"url": "https://example.com/empty"})

    assert response.status_code == 422
    assert "No readable text found" in response.json()["detail"]


def test_success_returns_word_list():
    """A valid article URL returns 200 with a non-empty list of {word, weight} objects."""
    article = (
        "machine learning artificial intelligence deep learning "
        "neural networks data science python programming algorithms"
    )
    mock_cls, _ = _make_mock_client(article)

    with patch("extractor.httpx.AsyncClient", mock_cls), \
         patch("extractor.trafilatura.extract", return_value=article):
        response = client.post("/analyze", json={"url": "https://example.com/article"})

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0
    assert all("word" in item and "weight" in item for item in data)
    assert all(0.0 <= item["weight"] <= 1.0 for item in data)


def test_success_weights_sorted_descending():
    """The full end-to-end response is sorted highest-weight-first."""
    article = "technology technology technology innovation innovation data data science science"
    mock_cls, _ = _make_mock_client(article)

    with patch("extractor.httpx.AsyncClient", mock_cls), \
         patch("extractor.trafilatura.extract", return_value=article):
        response = client.post("/analyze", json={"url": "https://example.com/article"})

    data = response.json()
    weights = [item["weight"] for item in data]
    assert weights == sorted(weights, reverse=True)
