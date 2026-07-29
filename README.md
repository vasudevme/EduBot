# EduAI - AI-Powered Educational Chatbot

**EduAI** is a modern, production-ready AI Educational Chatbot built with **React (Vite) + Tailwind CSS** on the frontend and **Python FastAPI** on the backend, integrated with **OpenRouter API**.

---

## 🌟 Key Features

* 🎓 **Strict Educational Focus**: Specialized in answering questions related to programming, STEM, academics, interview preparation, aptitude questions, and study plans.
* 🛡️ **Built-in Guardrails**: Politely refuses non-educational queries with a standard notification message.
* 🤖 **OpenRouter LLMs**: Powered by free and standard OpenRouter models (`qwen/qwen3-8b:free` / `qwen/qwen3-8b` with automated fallbacks to `inclusionai/ling-3.0-flash:free`, `openai/gpt-oss-20b:free`, etc.).
* 🎨 **ChatGPT-Inspired UI**: Glassmorphism design system, dark/light mode toggle, font size adjuster, mobile-responsive sidebar.
* 📝 **Rich Content Rendering**: Markdown tables, syntax-highlighted code blocks with line numbers & copy buttons, KaTeX math equation rendering ($E=mc^2$).
* 🛠️ **Study Action Tools**: Preset buttons for *Explain*, *Simplify*, *Summarize*, *Generate Notes*, *Flashcards*, *Create Quiz*, *Math Step-by-Step*.
* 📁 **Local Chat History**: Persistent chat sessions stored in `localStorage` with rename and delete options.
* ⏹️ **Stop & Regenerate**: Stop active response generation (`AbortController`) and regenerate responses anytime.

---

## 🏗️ Architecture

```text
EduBot/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI initialization, CORS & health endpoints
│   │   ├── core/config.py       # Pydantic settings & OpenRouter configuration
│   │   ├── models/chat.py       # Pydantic schemas (ChatRequest, ChatResponse, ModelInfo)
│   │   ├── routes/chat.py       # POST /api/chat, GET /api/models, GET /api/health
│   │   ├── services/openrouter.py # Async HTTPX client with automated model fallbacks
│   │   └── prompts/system_prompt.py # System prompts & study tool prompts
│   ├── .env                     # OPENROUTER_API_KEY
│   └── requirements.txt         # FastAPI, Uvicorn, HTTPX, Pydantic
│
└── frontend/
    ├── src/
    │   ├── components/          # Sidebar, ChatWindow, MessageItem, InputArea, HomeState, SettingsModal
    │   ├── context/             # ChatContext, ThemeContext
    │   ├── services/api.js      # Axios client
    │   ├── utils/storage.js     # LocalStorage session manager
    │   └── index.css            # Tailwind CSS directives & glassmorphic tokens
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Quick Start Guide

### 1. Backend Setup (FastAPI)

1. Open a terminal and navigate to `backend/`:
   ```bash
   cd backend
   ```
2. Activate your virtual environment and install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Configure your OpenRouter API key in `backend/.env`:
   ```env
   OPENROUTER_API_KEY="sk-or-v1-your-openrouter-key"
   DEFAULT_MODEL="qwen/qwen3-8b:free"
   ```
4. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
5. API Interactive Documentation is available at: `http://localhost:8000/docs`

---

### 2. Frontend Setup (React + Vite)

1. Open a second terminal and navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and go to `http://localhost:5173`.

---

## 🔒 Security & Best Practices

- OpenRouter API keys are strictly kept in the `backend/.env` file and **never exposed to the frontend**.
- All incoming requests are parsed and validated using **Pydantic** schemas.
- CORS is enabled specifically for the frontend origins (`http://localhost:5173`).
