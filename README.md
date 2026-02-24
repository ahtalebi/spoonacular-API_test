# 🍽 Recipe Finder

A full-stack web application that lets you search for recipes by keyword, browse results with images, and dive into full details — ingredients, step-by-step instructions, and source links.

Built with a **FastAPI** backend and a **React + Vite** frontend, powered by the [Spoonacular Food API](https://spoonacular.com/food-api).

---

## ✨ Features

- Search recipes by any keyword (e.g. "chicken", "pasta", "tiramisu")
- Browse 5 matching results displayed as image cards
- Click any card to load full recipe details instantly
- Friendly hint message when no results are found
- Dark editorial UI with smooth animations

---

## 🗂 Project Structure

```
spoonacular-test/
│
├── backend/                        # Python / FastAPI server
│   ├── main.py                     # 🔧 Core API server — defines /search and /recipe/{id} endpoints that talk to Spoonacular. Written in Python.
│   ├── requirements.txt            # 📦 Python dependency list — tells pip which packages to install (FastAPI, uvicorn, requests, dotenv). Plain text.
│   ├── .env                        # 🔑 Secret config file — stores your Spoonacular API key. Never pushed to GitHub. Plain text.
│   └── venv/                       # 🐍 Python virtual environment — isolated package sandbox. Auto-generated, not pushed to GitHub.
│
├── src/                            # React component source files
│   ├── main.jsx                    # 🚀 React entry point — mounts the App into the HTML page. Written in JSX (JavaScript + HTML).
│   ├── App.jsx                     # 🧠 Root component — manages app state and controls which stage (search / results / detail) is shown. Written in JSX.
│   ├── App.module.css              # 🎨 Styles for App.jsx — header, hero section, footer, layout. Written in CSS.
│   ├── api.js                      # 🌐 API helper — contains fetch calls to the backend (/search and /recipe/{id}). Written in JavaScript.
│   ├── SearchBar.jsx               # 🔍 Search input component — text field and search button with loading spinner. Written in JSX.
│   ├── SearchBar.module.css        # 🎨 Styles for SearchBar.jsx — input field, button, spinner animation. Written in CSS.
│   ├── RecipeGrid.jsx              # 🃏 Recipe cards component — renders 5 image cards the user can click to choose a recipe. Written in JSX.
│   ├── RecipeGrid.module.css       # 🎨 Styles for RecipeGrid.jsx — card grid layout, image hover effects, animations. Written in CSS.
│   ├── RecipeDetail.jsx            # 📖 Detail view component — shows full recipe info: image, ingredients, step-by-step instructions, source link. Written in JSX.
│   ├── RecipeDetail.module.css     # 🎨 Styles for RecipeDetail.jsx — hero layout, ingredient list, numbered steps. Written in CSS.
│   └── index.css                   # 🌍 Global styles — base reset, CSS variables (colors, fonts), shared animations. Written in CSS.
│
├── index.html                      # 🏠 HTML shell — the single HTML page React renders into. Loads Google Fonts. Written in HTML.
├── package.json                    # 📦 Node dependency list — defines the project name, scripts (dev/build), and npm packages (React, Vite). Written in JSON.
├── vite.config.js                  # ⚙️ Vite configuration — sets up the React plugin and dev server port (3000). Written in JavaScript.
└── .gitignore                      # 🚫 Git exclusion rules — prevents venv/, node_modules/, .env, and build artifacts from being pushed. Plain text.
```

---

## ⚙️ Setup & Running

### Prerequisites
- Python 3.9+
- Node.js 18+
- A free [Spoonacular API key](https://spoonacular.com/food-api/console#Dashboard)

---

### Backend

```bash
cd backend

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create your .env file
echo "SPOONACULAR_API_KEY=your_key_here" > .env

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at → `http://localhost:8000`  
Swagger UI at → `http://localhost:8000/docs`

---

### Frontend

Open a **new terminal tab**:

```bash
cd spoonacular-test   # project root
npm install
npm run dev
```

Frontend runs at → `http://localhost:3000`

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/search?query=chicken` | Search for up to 5 recipes by keyword |
| GET | `/recipe/{id}` | Get full details for a specific recipe by ID |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Backend language | Python 3 |
| Backend framework | FastAPI |
| Backend server | Uvicorn |
| Frontend language | JavaScript (JSX) |
| Frontend framework | React 18 |
| Frontend build tool | Vite |
| Styling | CSS Modules |
| External API | Spoonacular Food API |

---

## 🔒 Environment Variables

Create a `.env` file inside the `backend/` folder:

```
SPOONACULAR_API_KEY=your_api_key_here
```

> ⚠️ This file is listed in `.gitignore` and will **never** be pushed to GitHub.

---

## 📝 License

MIT
