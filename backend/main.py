# FastAPI backend for the 3D Word Cloud application. Provides an endpoint to analyze a given URL, fetches the article text, and extracts keywords with their weights for visualization in the frontend. CORS is configured to allow requests from specified origins, which can be set via the CORS_ORIGINS environment variable.


import os
from typing import Annotated

import httpx
from fastapi import Body, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl


from extractor import fetch_article_text
from nlp import extract_keywords

app = FastAPI()

_cors_env = os.getenv("CORS_ORIGINS", "http://localhost:5173")
cors_origins = [o.strip() for o in _cors_env.split(",")] if _cors_env else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    url: HttpUrl


class WordWeight(BaseModel):
    word: str
    weight: float

_ANALYZE_EXAMPLES = {
    "valid": {
        "summary": "Valid article URL",
        "description": "A reachable URL with extractable article text. Returns a ranked list of keywords.",
        "value": {"url": "https://httpbin.org/html"},
    },
    "invalid_url": {
        "summary": "Malformed URL → 422",
        "description": "Any string that is not a valid URL is rejected by Pydantic before the handler runs.",
        "value": {"url": "not-a-url"},
    },
    "missing_field": {
        "summary": "Missing url field → 422",
        "description": "A body with no url key fails schema validation immediately.",
        "value": {},
    },
    "fetch_failure": {
        "summary": "Unreachable page → 400",
        "description": "If the upstream server returns 4xx/5xx the API responds with 400 and includes the upstream status code in the detail.",
        "value": {"url": "https://example.com/this-page-does-not-exist"},
    },
    "no_text": {
        "summary": "No readable text → 422",
        "description": "The page loads but trafilatura finds no article body (e.g. a redirect or nav-only page).",
        "value": {"url": "https://example.com"},
    },
}

@app.post(
    "/analyze",
    response_model=list[WordWeight],
    responses={
        200: {"description": "Ranked keyword list, weights normalized to [0.0, 1.0]"},
        400: {"description": "Article could not be fetched (upstream HTTP error)"},
        422: {"description": "Invalid URL, missing field, or no readable text found"},
    },
)
async def analyze(req: Annotated[AnalyzeRequest, Body(openapi_examples=_ANALYZE_EXAMPLES)]):
    try:
        text = await fetch_article_text(str(req.url))
    except httpx.HTTPStatusError as e:
        # 400 rather than propagating the upstream status code directly
        raise HTTPException(status_code=400, detail=f"Failed to fetch article: HTTP {e.response.status_code}")
    except Exception as e:
        raise HTTPException(status_code=400, detail="Could not retrieve article")

    if not text.strip():
        raise HTTPException(status_code=422, detail="No readable text found at URL")

    return extract_keywords(text)
