# 3D Word Cloud Take Home Assessment – Implementation Guide

## 🚨 Important

Follow all instructions exactly.  
Upload only necessary project files to the repository.  
Do not commit environment folders (`venv`, `node_modules`, build folders).

---

# Overview

Build a small interactive website that visualizes topics from a news article as a **3D word cloud**.

- **Frontend:** React + TypeScript + React Three Fiber (Three.js)
- **Backend:** Python + FastAPI
- **Goal:** Demonstrate full-stack integration:
  - User inputs URL
  - Backend crawls + processes text
  - Frontend visualizes extracted topics in 3D

Focus on:

- Clean architecture
- Clear data flow
- Structured commit history
- Creativity in visualization

---

# Project Structure

```
3D-Word-Cloud-{FirstName}/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── ...
├── frontend/
│   └── ...
├── setup.sh
├── README.md
└── Instructions.md
```

Repository name format:

```
3D-Word-Cloud-{FirstName}
```

Example:

```
3D-Word-Cloud-Toni
```

---

# Frontend Requirements

## Must Use

- React
- TypeScript
- React Three Fiber

## Required Features

### 1. Input Control

- Text field for URL
- Pre-populated with sample article links

### 2. API Call

- Send URL to backend
- Handle:
  - Loading state
  - Error state
  - Success state

### 3. 3D Word Cloud

- Render interactive 3D text
- Words vary by:
  - Size
  - Position
  - Color
  - Animation

Creative ideas:

- Rotating sphere layout
- Hover scaling
- Click to highlight related words
- Subtle animation with sine wave
- Orbit controls

---

# Backend Requirements

## Must Use

- Python
- FastAPI

## Required Endpoint

### POST `/analyze`

Request:

```json
{ "url": "<article_url>" }
```

Response:

```json
[
  { "word": "economy", "weight": 0.73 },
  { "word": "inflation", "weight": 0.65 }
]
```

---

## Backend Responsibilities

### 1. Fetch Article Text

- Basic crawling is fine
- Show ability to:
  - Retrieve content
  - Clean irrelevant markup
- No need to handle extreme edge cases

Recommended libraries:

- httpx
- trafilatura or readability-lxml
- beautifulsoup4

### 2. Process Text

Perform keyword/topic extraction using:

- TF-IDF (safe and fast)
- OR LDA / LSA / BERTopic

Return structured word cloud data with weights.

---

# End-to-End Flow

User enters URL  
→ Frontend sends API request  
→ Backend fetches + extracts text  
→ Backend performs keyword extraction  
→ Backend returns structured word data  
→ Frontend renders interactive 3D word cloud

This flow must be clear and traceable in your code.

---

# Running the Project

You must include:

## 1. Minimal README

Include:

- Setup steps
- Libraries used
- How to run
- Notes or assumptions

## 2. Root Setup Script (`setup.sh`)

Must:

- Install backend dependencies
- Install frontend dependencies
- Start both servers
- Work on macOS
- Be executable

---

# Commit History Requirements

Commit history must reflect development progression.

Use structured commit prefixes:

## `chore`

Project setup and non-feature work

- chore: initialize repo
- chore: add setup script
- chore: configure CORS
- chore: update dependencies

## `feat`

New functionality

- feat: add POST /analyze endpoint
- feat: implement article text extraction
- feat: add tfidf keyword extraction
- feat: render 3d word cloud
- feat: connect frontend to backend

## `fix`

Bug fixes

- fix: handle invalid URL input
- fix: correct tfidf weighting
- fix: resolve CORS issue

---

# Code Quality Expectations

Focus on:

- Clean file organization
- Clear function separation
- Meaningful variable names
- Typed interfaces in TypeScript
- Typed request/response models in FastAPI
- No commented-out junk
- No unnecessary files in repo

---

# Stand-Out Tips

## 1. Strong API Contract

Define response types clearly and consistently.

## 2. Handle Basic Errors Gracefully

- Invalid URL → 400
- Fetch failure → clear error
- Empty text → friendly message

## 3. Limit Word Count

Return top 30–80 keywords to avoid rendering overload.

## 4. Small Creative Touches Matter

- Smooth rotation
- Word hover scaling
- Clean loading spinner
- Dark modern UI

## 5. Keep NLP Simple

TF-IDF is safer than overengineering.

---

# AI Usage Guidance

When using AI assistance:

Ask for:

- Incremental changes
- Clear explanation before altering structure
- Typed interfaces
- Proper separation between API layer and NLP logic
- Minimal dependency sprawl

Always:

- Test after each major change
- Commit in small steps
- Keep the main branch stable

---

# Final Checklist Before Submitting

- Repo named correctly
- Only required files committed
- setup.sh works
- README exists
- POST /analyze works
- URL input works
- 3D word cloud renders
- Words scale by weight
- Clean commit history
- No debug logs left in production

---

This project is evaluated on:

- End-to-end integration
- Clarity
- Code structure
- Creativity
- Commit consistency
