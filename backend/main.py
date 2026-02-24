import requests
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()
API_KEY = os.getenv("SPOONACULAR_API_KEY")

if not API_KEY:
    raise ValueError("Please set SPOONACULAR_API_KEY in your .env file")

BASE_URL = "https://api.spoonacular.com/recipes"

app = FastAPI(title="Recipe API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/search")
def search_recipes(query: str, number: int = 5):
    """Search recipes by keyword"""
    response = requests.get(
        f"{BASE_URL}/complexSearch",
        params={
            "query": query,
            "number": number,
            "apiKey": API_KEY,
        },
    )
    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail=response.text)

    results = response.json().get("results", [])
    return {"results": results}


@app.get("/recipe/{recipe_id}")
def get_recipe(recipe_id: int):
    """Get full recipe details by ID"""
    response = requests.get(
        f"{BASE_URL}/{recipe_id}/information",
        params={"apiKey": API_KEY},
    )
    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail=response.text)

    data = response.json()
    return {
        "id": data.get("id"),
        "title": data.get("title"),
        "image": data.get("image"),
        "sourceUrl": data.get("sourceUrl"),
        "readyInMinutes": data.get("readyInMinutes"),
        "servings": data.get("servings"),
        "ingredients": [
            ing["original"] for ing in data.get("extendedIngredients", [])
        ],
        "instructions": [
            {
                "name": inst.get("name", ""),
                "steps": [
                    {"number": s["number"], "step": s["step"]}
                    for s in inst.get("steps", [])
                ],
            }
            for inst in data.get("analyzedInstructions", [])
        ],
    }
