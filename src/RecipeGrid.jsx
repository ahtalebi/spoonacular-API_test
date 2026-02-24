import styles from './RecipeGrid.module.css'

export default function RecipeGrid({ recipes, onSelect }) {
  return (
    <div className={styles.grid}>
      <p className={styles.prompt}>Click a recipe to see the full details →</p>
      <div className={styles.cards}>
        {recipes.map((recipe, i) => (
          <button
            key={recipe.id}
            className={styles.card}
            onClick={() => onSelect(recipe.id)}
            style={{ animationDelay: `${i * 0.07}s` }}
          >
            <div className={styles.imageWrap}>
              {recipe.image ? (
                <img src={recipe.image} alt={recipe.title} className={styles.image} />
              ) : (
                <div className={styles.noImage}>No image</div>
              )}
              <div className={styles.overlay}>
                <span className={styles.viewBtn}>View Recipe</span>
              </div>
            </div>
            <div className={styles.info}>
              <span className={styles.index}>{String(i + 1).padStart(2, '0')}</span>
              <span className={styles.title}>{recipe.title}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
