import styles from './RecipeDetail.module.css'

export default function RecipeDetail({ recipe, onBack }) {
  return (
    <div className={`${styles.detail} fade-up`}>
      <button className={styles.back} onClick={onBack}>
        ← Back to results
      </button>

      <div className={styles.hero}>
        {recipe.image && (
          <img src={recipe.image} alt={recipe.title} className={styles.heroImg} />
        )}
        <div className={styles.heroInfo}>
          <h2 className={styles.title}>{recipe.title}</h2>
          <div className={styles.meta}>
            {recipe.readyInMinutes && (
              <span>⏱ {recipe.readyInMinutes} min</span>
            )}
            {recipe.servings && (
              <span>🍽 {recipe.servings} servings</span>
            )}
          </div>
          {recipe.sourceUrl && (
            <a href={recipe.sourceUrl} target="_blank" rel="noreferrer" className={styles.source}>
              View original source ↗
            </a>
          )}
        </div>
      </div>

      <div className={styles.body}>
        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Ingredients</h3>
          <ul className={styles.ingredients}>
            {recipe.ingredients.map((ing, i) => (
              <li key={i} className={styles.ingredient}>{ing}</li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Instructions</h3>
          {recipe.instructions.length === 0 ? (
            <p className={styles.noInstr}>No step-by-step instructions available.</p>
          ) : (
            recipe.instructions.map((block, bi) => (
              <div key={bi}>
                {block.name && (
                  <p className={styles.instrBlockName}>{block.name}</p>
                )}
                <ol className={styles.steps}>
                  {block.steps.map((s) => (
                    <li key={s.number} className={styles.step}>
                      <span className={styles.stepNum}>{s.number}</span>
                      <span className={styles.stepText}>{s.step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  )
}
