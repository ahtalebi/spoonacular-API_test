import requests
import os
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# ── Logging setup ─────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)

# ── Env & config ──────────────────────────────────────────────────────────────
load_dotenv()
API_KEY = os.getenv("SPOONACULAR_API_KEY")

if not API_KEY:
    raise ValueError("Please set SPOONACULAR_API_KEY in your .env file")

BASE_URL = "https://api.spoonacular.com/recipes"

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="Recipe API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/search")
def search_recipes(query: str, number: int = 5):
    logger.info(f"Search request received — query: '{query}', number: {number}")

    response = requests.get(
        f"{BASE_URL}/complexSearch",
        params={"query": query, "number": number, "apiKey": API_KEY},
    )

    if response.status_code != 200:
        logger.error(f"Spoonacular search failed — status: {response.status_code}, body: {response.text}")
        raise HTTPException(status_code=response.status_code, detail=response.text)

    results = response.json().get("results", [])
    logger.info(f"Search returned {len(results)} result(s) for query: '{query}'")

    if len(results) == 0:
        logger.warning(f"No results found for query: '{query}'")

    return {"results": results}


@app.get("/recipe/{recipe_id}")
def get_recipe(recipe_id: int):
    logger.info(f"Recipe detail request — id: {recipe_id}")

    response = requests.get(
        f"{BASE_URL}/{recipe_id}/information",
        params={"apiKey": API_KEY},
    )

    if response.status_code != 200:
        logger.error(f"Spoonacular recipe fetch failed — id: {recipe_id}, status: {response.status_code}, body: {response.text}")
        raise HTTPException(status_code=response.status_code, detail=response.text)

    d = response.json()
    title = d.get("title", "Unknown")
    logger.info(f"Recipe fetched successfully — id: {recipe_id}, title: '{title}'")

    # ── Log missing top-level fields ──────────────────────────────────────────
    for field in ["image", "sourceUrl", "summary", "readyInMinutes", "servings"]:
        if not d.get(field):
            logger.warning(f"Missing field '{field}' for recipe: '{title}' (id: {recipe_id})")

    if not d.get("analyzedInstructions"):
        logger.warning(f"No analyzed instructions for recipe: '{title}' (id: {recipe_id})")

    if not d.get("cuisines"):
        logger.info(f"No cuisines listed for recipe: '{title}' (id: {recipe_id})")

    if not d.get("occasions"):
        logger.info(f"No occasions listed for recipe: '{title}' (id: {recipe_id})")

    # ── Process ingredients with per-ingredient logging ───────────────────────
    ingredients = []
    raw_ingredients = d.get("extendedIngredients", [])
    logger.info(f"Processing {len(raw_ingredients)} ingredient(s) for recipe: '{title}'")

    for ing in raw_ingredients:
        name  = ing.get("nameClean") or ing.get("name", "unknown")
        image = ing.get("image")

        if not image:
            logger.warning(f"  ⚠ No image for ingredient: '{name}' — frontend will show placeholder")
            image_url = None
        else:
            image_url = f"https://spoonacular.com/cdn/ingredients_100x100/{image}"
            logger.debug(f"  ✓ Ingredient: '{name}' — image: {image_url}")

        us     = ing.get("measures", {}).get("us", {})
        metric = ing.get("measures", {}).get("metric", {})

        if not us.get("amount"):
            logger.warning(f"  ⚠ Missing US measurement for ingredient: '{name}'")
        if not metric.get("amount"):
            logger.warning(f"  ⚠ Missing metric measurement for ingredient: '{name}'")

        ingredients.append({
            "name":          name,
            "original":      ing.get("original"),
            "image":         image_url,
            "amount_us":     us.get("amount"),
            "unit_us":       us.get("unitLong"),
            "amount_metric": metric.get("amount"),
            "unit_metric":   metric.get("unitLong"),
        })

    # ── Process instructions ──────────────────────────────────────────────────
    instructions = []
    for inst in d.get("analyzedInstructions", []):
        steps = inst.get("steps", [])
        logger.info(f"Instruction block '{inst.get('name') or 'main'}' has {len(steps)} step(s)")
        instructions.append({
            "name": inst.get("name", ""),
            "steps": [
                {
                    "number":      s["number"],
                    "step":        s["step"],
                    "ingredients": [i["name"] for i in s.get("ingredients", [])],
                    "equipment":   [e["name"] for e in s.get("equipment", [])],
                    "length":      s.get("length"),
                }
                for s in steps
            ],
        })

    # ── Timing ────────────────────────────────────────────────────────────────
    prep  = d.get("preparationMinutes") or 0
    cook  = d.get("cookingMinutes") or 0
    total = d.get("readyInMinutes") or (prep + cook)

    logger.info(
        f"Recipe ready — '{title}' | "
        f"prep: {prep}m, cook: {cook}m, total: {total}m | "
        f"servings: {d.get('servings')} | "
        f"health: {d.get('healthScore')} | "
        f"score: {round(d.get('spoonacularScore', 0))}%"
    )

    return {
        "id":             d.get("id"),
        "title":          title,
        "image":          d.get("image"),
        "sourceUrl":      d.get("sourceUrl"),
        "spoonacularUrl": d.get("spoonacularSourceUrl"),
        "creditsText":    d.get("creditsText"),
        "preparationMinutes": prep,
        "cookingMinutes":     cook,
        "readyInMinutes":     total,
        "servings":        d.get("servings"),
        "pricePerServing": round(d.get("pricePerServing", 0) / 100, 2),
        "healthScore":     d.get("healthScore"),
        "spoonacularScore": round(d.get("spoonacularScore", 0)),
        "aggregateLikes":  d.get("aggregateLikes"),
        "weightWatcherSmartPoints": d.get("weightWatcherSmartPoints"),
        "vegetarian":  d.get("vegetarian"),
        "vegan":       d.get("vegan"),
        "glutenFree":  d.get("glutenFree"),
        "dairyFree":   d.get("dairyFree"),
        "veryHealthy": d.get("veryHealthy"),
        "cheap":       d.get("cheap"),
        "sustainable": d.get("sustainable"),
        "lowFodmap":   d.get("lowFodmap"),
        "cuisines":    d.get("cuisines", []),
        "dishTypes":   d.get("dishTypes", []),
        "diets":       d.get("diets", []),
        "occasions":   d.get("occasions", []),
        "summary":     d.get("summary", ""),
        "ingredients": ingredients,
        "instructions": instructions,
    }


@app.get("/debug/{recipe_id}")
def debug_recipe(recipe_id: int):
    """Raw Spoonacular response — for development only"""
    logger.info(f"Debug request for recipe id: {recipe_id}")
    response = requests.get(
        f"{BASE_URL}/{recipe_id}/information",
        params={"apiKey": API_KEY},
    )
    return response.json()
