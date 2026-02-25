# Fetches the article HTML with httpx and extracts the main text content using trafilatura.

# Adds User-Agent header to avoid being blocked by some websites and sets a timeout for the request. The extracted text is returned as a string, or an empty string if extraction fails.

import os

import httpx
import trafilatura

REQUEST_TIMEOUT = int(os.getenv("REQUEST_TIMEOUT", "15"))


async def fetch_article_text(url: str) -> str:
    headers = {"User-Agent": "Mozilla/5.0 (compatible; WordCloudBot/1.0)"}
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT, follow_redirects=True) as client:
        response = await client.get(url, headers=headers)
        response.raise_for_status()
    return trafilatura.extract(response.text) or ""
