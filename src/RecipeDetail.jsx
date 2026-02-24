import { useState } from 'react'
import styles from './RecipeDetail.module.css'

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

function formatMinutes(mins) {
  if (!mins) return null
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

function ScoreRing({ value, label, color }) {
  const r = 32
  const circ = 2 * Math.PI * r
  const fill = (value / 100) * circ
  return (
    <div className={styles.ring}>
      <svg width="80" height="80" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#2a2a2a" strokeWidth="6" />
        <circle
          cx="40" cy="40" r={r} fill="none"
          stroke={color} strokeWidth="6"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 40 40)"
        />
      </svg>
      <div className={styles.ringInner}>
        <span className={styles.ringValue} style={{ color }}>{Math.round(value)}</span>
      </div>
      <span className={styles.ringLabel}>{label}</span>
    </div>
  )
}

function MetaCard({ icon, label, value }) {
  return (
    <div className={styles.metaCard}>
      <span className={styles.metaIcon}>{icon}</span>
      <div className={styles.metaText}>
        <span className={styles.metaVal}>{value}</span>
        <span className={styles.metaLabel}>{label}</span>
      </div>
    </div>
  )
}

export default function RecipeDetail({ recipe, onBack }) {
  const [unit, setUnit] = useState('us')

  const dietSet = new Set((recipe.diets || []).map(d => d.toLowerCase()))
  ;[
    recipe.glutenFree  && 'gluten free',
    recipe.dairyFree   && 'dairy free',
    recipe.vegan       && 'vegan',
    recipe.vegetarian  && 'vegetarian',
    recipe.lowFodmap   && 'low fodmap',
    recipe.sustainable && 'sustainable',
  ].filter(Boolean).forEach(d => dietSet.add(d))
  const allDiets = [...dietSet]
  const allOccasions = [...new Set((recipe.occasions || []).map(o => o.toLowerCase()))]

  const DIET_COLORS = {
    'gluten free': '#7ecba1', 'dairy free': '#7ec4cb',
    'vegetarian': '#a8d97f',  'vegan': '#6dbf8a',
    'low fodmap': '#c4d97f',  'sustainable': '#82c9b0',
    'lacto ovo vegetarian': '#a8d97f',
  }
  const OCCASION_COLORS = {
    'fall': '#d4924a', 'winter': '#7bacd4',
    'spring': '#a8d97f', 'summer': '#d4c24a',
  }

  return (
    <div className={`${styles.detail} fade-up`}>

      {/* Back */}
      <div className={styles.topBar}>
        <button className={styles.back} onClick={onBack}>← Back to results</button>
      </div>

      {/* Title block — full width above everything */}
      <div className={styles.titleBlock}>
        {recipe.cuisines?.length > 0 && (
          <div className={styles.topTags}>
            {recipe.cuisines.map(c => <span key={c} className={styles.cuisineTag}>{c}</span>)}
            {recipe.dishTypes?.map(d => <span key={d} className={styles.dishTag}>{d}</span>)}
          </div>
        )}
        <h2 className={styles.title}>{recipe.title}</h2>
        {recipe.creditsText && <p className={styles.credits}>by {recipe.creditsText}</p>}
      </div>

      {/* Hero: image left, info right */}
      <div className={styles.hero}>
        <div className={styles.heroLeft}>
          {recipe.image
            ? <img src={recipe.image} alt={recipe.title} className={styles.heroImg} />
            : <div className={styles.noImg}>No image</div>
          }
        </div>

        <div className={styles.heroRight}>
          {(recipe.healthScore > 0 || recipe.spoonacularScore > 0) && (
            <div className={styles.scoresRow}>
              {recipe.healthScore > 0 && (
                <ScoreRing value={recipe.healthScore} label="Health Score" color="#7ecba1" />
              )}
              {recipe.spoonacularScore > 0 && (
                <ScoreRing value={recipe.spoonacularScore} label="Spoonacular" color="#d4a853" />
              )}
              <div className={styles.scoreNote}>
                <p>Out of <strong>100</strong></p>
                {recipe.aggregateLikes > 0 && <p>❤️ <strong>{recipe.aggregateLikes}</strong> liked this</p>}
                {recipe.veryHealthy && <p>💚 Very healthy</p>}
              </div>
            </div>
          )}

          <div className={styles.metaGrid}>
            {recipe.preparationMinutes > 0 && <MetaCard icon="🔪" label="Prep"        value={formatMinutes(recipe.preparationMinutes)} />}
            {recipe.cookingMinutes     > 0 && <MetaCard icon="🍳" label="Cook"        value={formatMinutes(recipe.cookingMinutes)} />}
            {recipe.readyInMinutes     > 0 && <MetaCard icon="⏱" label="Total"       value={formatMinutes(recipe.readyInMinutes)} />}
            {recipe.servings           > 0 && <MetaCard icon="🍽" label="Serves"      value={recipe.servings} />}
            {recipe.pricePerServing    > 0 && <MetaCard icon="💵" label="Per serving" value={`$${recipe.pricePerServing}`} />}
            {recipe.weightWatcherSmartPoints > 0 && <MetaCard icon="⚖️" label="WW Points" value={recipe.weightWatcherSmartPoints} />}
          </div>

          {allDiets.length > 0 && (
            <div className={styles.pillSection}>
              <span className={styles.pillSectionLabel}>Diet</span>
              <div className={styles.pills}>
                {allDiets.map(d => (
                  <span key={d} className={styles.pill}
                    style={{ borderColor: DIET_COLORS[d] || '#555', color: DIET_COLORS[d] || '#aaa' }}>
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}

          {allOccasions.length > 0 && (
            <div className={styles.pillSection}>
              <span className={styles.pillSectionLabel}>Best for</span>
              <div className={styles.pills}>
                {allOccasions.map(o => (
                  <span key={o} className={styles.pill}
                    style={{ borderColor: OCCASION_COLORS[o] || '#555', color: OCCASION_COLORS[o] || '#aaa' }}>
                    {o}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className={styles.sources}>
            {recipe.sourceUrl && (
              <a href={recipe.sourceUrl} target="_blank" rel="noreferrer" className={styles.sourceLink}>
                Original recipe ↗
              </a>
            )}
            {recipe.spoonacularUrl && (
              <a href={recipe.spoonacularUrl} target="_blank" rel="noreferrer" className={styles.sourceLink}>
                Spoonacular page ↗
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Summary */}
      {recipe.summary && (
        <div className={styles.summary}>
          <p>{stripHtml(recipe.summary)}</p>
        </div>
      )}

      {/* ── INGREDIENTS — full width, image card grid ── */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Ingredients</h3>
          <div className={styles.unitToggle}>
            <button className={unit === 'us'     ? styles.unitActive : styles.unitBtn} onClick={() => setUnit('us')}>US</button>
            <button className={unit === 'metric' ? styles.unitActive : styles.unitBtn} onClick={() => setUnit('metric')}>Metric</button>
          </div>
        </div>

        <div className={styles.ingGrid}>
          {recipe.ingredients.map((ing, i) => {
            const amt     = unit === 'us' ? ing.amount_us     : ing.amount_metric
            const unt     = unit === 'us' ? ing.unit_us       : ing.unit_metric
            const measure = amt ? `${Math.round(amt * 10) / 10}${unt ? ' ' + unt : ''}` : ''
            return (
              <div key={i} className={styles.ingCard}>
                {ing.image
                  ? <img src={ing.image} alt={ing.name} className={styles.ingImg} />
                  : <div className={styles.ingImgPlaceholder}>🥄</div>
                }
                <span className={styles.ingName}>{ing.name}</span>
                {measure && <span className={styles.ingAmount}>{measure}</span>}
              </div>
            )
          })}
        </div>
      </section>

      {/* ── INSTRUCTIONS — full width, timeline ── */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>Instructions</h3>
        </div>

        {recipe.instructions.length === 0 ? (
          <p className={styles.noInstr}>No step-by-step instructions available.</p>
        ) : (
          recipe.instructions.map((block, bi) => (
            <div key={bi}>
              {block.name && <p className={styles.blockName}>{block.name}</p>}
              <ol className={styles.steps}>
                {block.steps.map((s, idx) => {
                  const isLast = idx === block.steps.length - 1
                  return (
                    <li key={s.number} className={styles.step}>
                      <div className={styles.timeline}>
                        <span className={styles.stepNum}>{s.number}</span>
                        {!isLast && <div className={styles.connector} />}
                      </div>
                      <div className={styles.stepBody}>
                        <p className={styles.stepText}>{s.step}</p>
                        <div className={styles.stepMeta}>
                          {s.equipment?.length > 0 && (
                            <span className={styles.stepTag}>🔧 {s.equipment.join(', ')}</span>
                          )}
                          {s.length && (
                            <span className={styles.stepTag}>⏱ {formatMinutes(s.length.number)}</span>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>
          ))
        )}
      </section>

    </div>
  )
}
