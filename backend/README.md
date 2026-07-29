# EduAI Backend (FastAPI + OpenRouter)

FastAPI backend for **EduAI** - an AI Educational Chatbot that answers questions strictly related to education, programming, academics, and career guidance.

## Setup & Running

1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Configure `.env`:
   ```env
   OPENROUTER_API_KEY="sk-or-v1-your-key-here"
   DEFAULT_MODEL="qwen/qwen3-8b:free"
   ```
3. Run the development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
4. Access API docs at: `http://localhost:8000/docs`
