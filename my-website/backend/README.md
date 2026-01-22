# Vishnav Backend

FastAPI backend with Beanie ODM (MongoDB).

## Setup

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Environment variables:
   Copy `.env.example` to `.env` and adjust values.

3. Run:
   ```bash
   uvicorn app.main:app --reload
   ```

## Architecture

- **FastAPI**: Async Web Framework
- **Beanie**: MongoDB ODM (Async)
- **Clean Architecture**:
    - `models`: Database Documents
    - `schemas`: Pydantic models for API layers
    - `services`: Business logic
    - `routes`: API Controlers
