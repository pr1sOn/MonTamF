import React, { useState, useEffect, useRef } from 'react'
import { motion, useInView, animate } from 'framer-motion'
import styles from './Calculator.module.css'

export default function Calculator({ onPartnerClick }: { onPartnerClick?: () => void }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const [clientsPerDay, setClientsPerDay] = useState(50)
  const [daysOpen, setDaysOpen] = useState(26)
  const [avgBasket, setAvgBasket] = useState(120)
  const [pos, setPos] = useState(1)
  
  const [mode, setMode] = useState<'Pessimiste' | 'Réaliste' | 'Optimiste'>('Réaliste')
  
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    let multiplier = 0.10
    if (mode === 'Pessimiste') multiplier = 0.05
    if (mode === 'Optimiste') multiplier = 0.15

    // Calculation:
    // How many clients per year? -> clientsPerDay * daysOpen * 12
    // Extra revenue = Yearly Clients * avgBasket * multiplier * pos
    const target = Math.round((clientsPerDay * daysOpen * 12) * avgBasket * multiplier * pos)
    
    // Animate value
    const controls = animate(displayValue, target, {
      duration: 0.8,
      onUpdate(value) {
        setDisplayValue(Math.round(value))
      }
    })
    return () => controls.stop()
  }, [clientsPerDay, daysOpen, avgBasket, pos, mode])

  return (
    <section className={styles.section} id="calculator" ref={ref}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTag}>Calculateur ROI</div>
          <motion.h2 
            className={styles.sectionTitle}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            Calculez votre manque à gagner
          </motion.h2>
          <p className={styles.sectionDesc}>
            Déplacez les curseurs. Voyez combien vous laissez sur la table chaque mois sans fidéliser.
          </p>
        </div>

        <motion.div 
          className={styles.card}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {/* LEFT PANEL */}
          <div className={styles.leftPanel}>
            
            <div className={styles.sliderGroup}>
              <div className={styles.sliderLabelRow}>
                <span className={styles.sliderLabel}>Clients par jour</span>
                <span className={styles.sliderValue}>{clientsPerDay}</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="500" 
                step="10"
                value={clientsPerDay} 
                onChange={e => setClientsPerDay(Number(e.target.value))}
                className={styles.sliderInput}
              />
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderLabelRow}>
                <span className={styles.sliderLabel}>Jours ouverts / mois</span>
                <span className={styles.sliderValue}>{daysOpen} jours</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="31" 
                step="1"
                value={daysOpen} 
                onChange={e => setDaysOpen(Number(e.target.value))}
                className={styles.sliderInput}
              />
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderLabelRow}>
                <span className={styles.sliderLabel}>Panier moyen (DH)</span>
                <span className={styles.sliderValue}>{avgBasket} DH</span>
              </div>
              <input 
                type="range" 
                min="20" 
                max="1000" 
                step="10"
                value={avgBasket} 
                onChange={e => setAvgBasket(Number(e.target.value))}
                className={styles.sliderInput}
              />
            </div>

            <div className={styles.sliderGroup}>
              <div className={styles.sliderLabelRow}>
                <span className={styles.sliderLabel}>Points de vente</span>
                <span className={styles.sliderValue}>{pos}</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="20" 
                step="1"
                value={pos} 
                onChange={e => setPos(Number(e.target.value))}
                className={styles.sliderInput}
              />
            </div>

          </div>

          {/* RIGHT PANEL */}
          <div className={styles.rightPanel}>
            <div className={styles.tabSwitch}>
              <button 
                className={`${styles.tabBtn} ${mode === 'Pessimiste' ? styles.tabBtnActive : ''}`}
                onClick={() => setMode('Pessimiste')}
              >
                Pessimiste
              </button>
              <button 
                className={`${styles.tabBtn} ${mode === 'Réaliste' ? styles.tabBtnActive : ''}`}
                onClick={() => setMode('Réaliste')}
              >
                Réaliste
              </button>
              <button 
                className={`${styles.tabBtn} ${mode === 'Optimiste' ? styles.tabBtnActive : ''}`}
                onClick={() => setMode('Optimiste')}
              >
                Optimiste
              </button>
            </div>

            <p style={{ fontSize: '0.8rem', color: '#666', marginBottom: '16px' }}>
              Si seulement {mode === 'Pessimiste' ? '5%' : mode === 'Réaliste' ? '10%' : '15%'} de vos clients reviennent grâce à la carte
            </p>

            <div className={styles.resultLabel}>Ventes annuelles supplémentaires estimées</div>
            <div className={styles.resultValue}>
              {displayValue.toLocaleString('fr-FR')} DH
            </div>

            <div className={styles.chipGrid}>
              <div className={styles.chip}>× 2 rétention client</div>
              <div className={styles.chip}>× 2 bénéfices nets</div>
              <div className={styles.chip}>+30% panier moyen</div>
              <div className={styles.chip}>+Avis Google auto</div>
            </div>

            <button className={styles.ctaBtn} onClick={onPartnerClick}>
              Je veux une démo gratuite →
            </button>
            <p style={{ fontSize: '0.7rem', color: '#666', marginTop: '12px' }}>
              Données basées sur les retours de nos clients existants.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
