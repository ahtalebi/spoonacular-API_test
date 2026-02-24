import { useState } from 'react'
import { searchRecipes, getRecipeDetails } from './api'
import SearchBar from './SearchBar'
import RecipeGrid from './RecipeGrid'
import RecipeDetail from './RecipeDetail'
import styles from './App.module.css'

export default function App() {
  const [stage, setStage] = useState('search')   // 'search' | 'results' | 'detail'
  const [loading, setLoading] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [recipes, setRecipes] = useState([])
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [error, setError] = useState(null)
  const [lastQuery, setLastQuery] = useState('')

  async function handleSearch(query) {
    setLoading(true)
    setError(null)
    setLastQuery(query)
    try {
      const results = await searchRecipes(query)
      if (results.length === 0) {
        setError(`"${query}" did not match any recipes. Try something like chicken, pasta, or tiramisu…`)
        setStage('search')
      } else {
        setRecipes(results)
        setStage('results')
      }
    } catch (e) {
      setError('Something went wrong. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  async function handleSelect(id) {
    setLoadingDetail(true)
    setError(null)
    try {
      const details = await getRecipeDetails(id)
      setSelectedRecipe(details)
      setStage('detail')
    } catch (e) {
      setError('Failed to load recipe details. Please try again.')
    } finally {
      setLoadingDetail(false)
    }
  }

  function handleBackToResults() {
    setStage('results')
    setSelectedRecipe(null)
  }

  function handleNewSearch() {
    setStage('search')
    setRecipes([])
    setSelectedRecipe(null)
    setError(null)
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <h1 className={styles.logo} onClick={handleNewSearch}>
            <span className={styles.logoAccent}>Recipe</span> Finder
          </h1>
          {stage !== 'search' && (
            <button className={styles.newSearch} onClick={handleNewSearch}>
              New Search
            </button>
          )}
        </div>
      </header>

      <main className={styles.main}>
        {stage === 'search' && (
          <div className={`${styles.hero} fade-up`}>
            <div className={styles.tagline}>
              <span className={styles.taglineSmall}>Discover your next</span>
              <h2 className={styles.taglineBig}>Favourite Dish</h2>
            </div>
            <SearchBar onSearch={handleSearch} loading={loading} />
            {error && (
              <div className={styles.errorHint}>
                <span className={styles.errorIcon}>›</span> {error}
              </div>
            )}
          </div>
        )}

        {stage === 'results' && (
          <div className={`fade-up`}>
            <div className={styles.resultsHeader}>
              <p className={styles.resultsLabel}>Results for</p>
              <h2 className={styles.resultsQuery}>"{lastQuery}"</h2>
              <SearchBar onSearch={handleSearch} loading={loading} />
            </div>
            {loadingDetail && (
              <div className={styles.loadingOverlay}>Loading recipe…</div>
            )}
            <RecipeGrid recipes={recipes} onSelect={handleSelect} />
          </div>
        )}

        {stage === 'detail' && selectedRecipe && (
          <RecipeDetail recipe={selectedRecipe} onBack={handleBackToResults} />
        )}
      </main>

      <footer className={styles.footer}>
        Powered by <a href="https://spoonacular.com/food-api" target="_blank" rel="noreferrer">Spoonacular API</a>
      </footer>
    </div>
  )
}
