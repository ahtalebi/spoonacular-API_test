const BASE = 'http://localhost:8000'

export async function searchRecipes(query) {
  const res = await fetch(`${BASE}/search?query=${encodeURIComponent(query)}&number=5`)
  if (!res.ok) throw new Error('Search failed')
  const data = await res.json()
  return data.results
}

export async function getRecipeDetails(id) {
  const res = await fetch(`${BASE}/recipe/${id}`)
  if (!res.ok) throw new Error('Failed to fetch recipe details')
  return res.json()
}
