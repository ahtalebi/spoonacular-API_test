import requests
import os
from dotenv import load_dotenv

load_dotenv()
API_KEY = os.getenv("SPOONACULAR_API_KEY")

BASE_URL = "https://api.spoonacular.com/recipes"

# Step 1: search
search_response = requests.get(
    f"{BASE_URL}/complexSearch",
    params={
        "query": "chicken",
        "number": 3,
        "apiKey": API_KEY
    }
)

data = search_response.json()
recipes = data.get("results", [])

print("\nRecipes found:\n")

for recipe in recipes:
    print(f"- {recipe['title']} (ID: {recipe['id']})")

# Step 2: get details of first recipe
if recipes:
    recipe_id = recipes[0]["id"]

    details_response = requests.get(
        f"{BASE_URL}/{recipe_id}/information",
        params={"apiKey": API_KEY}
    )

    details = details_response.json()

    print("\n--- FULL RECIPE DETAILS ---\n")
    print("Title:", details["title"])
    print("\nIngredients:")

    for ing in details.get("extendedIngredients", []):
        print(f"- {ing['original']}")

    print("\nInstructions:")
    print(details.get("instructions", "No instructions available"))
