import React, { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { MapPin, Bell, Gift, Send, Smartphone, Star, BarChart2 } from 'lucide-react'
import styles from './MarketingFeatures.module.css'

export default function MarketingFeatures() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    })
  }

  return (
    <section className={styles.section} id="marketing-features" ref={ref}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <div className={styles.sectionTag}>Fonctionnalités commerciales</div>
          <motion.h2 
            className={styles.sectionTitle}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            Vos clients vous oublient ? <br/> <span className="accent-gradient-text">Plus jamais.</span>
          </motion.h2>
        </div>

        <div className={styles.grid}>
          {/* Card 1: Notif push en 1 clic */}
          <motion.div custom={0} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={`${styles.card} ${styles.col6}`}>
            <h3 className={styles.cardTitle}>Notif push en 1 clic</h3>
            <p className={styles.cardDesc}>Directement sur leur écran de verrouillage. Zéro euro de publicité. Zéro intermédiaire.</p>
            
            <div className={styles.pushList}>
              {[
                { icon: <MapPin size={16}/>, title: 'Vous êtes à côté ? On vous attend.', desc: 'Notification envoyée quand le client passe près de chez vous.', badge: 'Géolocalisation' },
                { icon: <Bell size={16}/>, title: 'Votre récompense expire bientôt !', desc: 'Repassez avant vendredi pour en profiter.', badge: 'Relance auto' },
                { icon: <Gift size={16}/>, title: 'Bon anniversaire ! Cadeau offert.', desc: 'Offre valable toute la semaine.', badge: 'Anniversaire' },
                { icon: <Send size={16}/>, title: 'Promo flash — ce midi seulement.', desc: 'Directement sur l\'écran de verrouillage.', badge: 'Push gratuit' },
              ].map((push, i) => (
                <div key={i} className={styles.pushItem}>
                  <div className={styles.pushIconWrap}>{push.icon}</div>
                  <div className={styles.pushItemText}>
                    <div className={styles.pushItemTitle}>{push.title}</div>
                    <div className={styles.pushItemDesc}>{push.desc}</div>
                  </div>
                  <div className={styles.pushBadge}>{push.badge}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 2: Zéro friction client */}
          <motion.div custom={1} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={`${styles.card} ${styles.col6}`}>
            <h3 className={styles.cardTitle}>Zéro friction client</h3>
            <p className={styles.cardDesc}>Pas d'appli à télécharger. Pas de compte à créer. 2 clics et c'est dans leur téléphone.</p>
            <div className={styles.phoneMock}>
              <div className={styles.phonePass}>
                <div style={{ padding: '20px', textAlign: 'center' }}>
                  <Smartphone size={40} color="#666" style={{ marginBottom: '10px' }} />
                  <div style={{ color: '#fff', fontWeight: 600 }}>Apple Wallet</div>
                  <div style={{ color: '#888', fontSize: '0.7rem' }}>Ajouté avec succès</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 3: Toujours dans leur poche */}
          <motion.div custom={2} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={`${styles.card} ${styles.col4}`}>
            <h3 className={styles.cardTitle}>Toujours dans leur poche</h3>
            <p className={styles.cardDesc}>Visible sur l'écran de verrouillage. Jamais perdue, jamais oubliée.</p>
            <div className={styles.cardMock}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.8rem', color: '#888' }}>Pâtisserie Amine</div>
                <div style={{ fontSize: '0.7rem', color: '#666', background: '#222', padding: '2px 6px', borderRadius: '4px' }}>Wallet</div>
              </div>
              <div style={{ display: 'flex', gap: '4px', margin: '16px 0' }}>
                {[1,2,3,4,5].map(i => <div key={i} style={{ width: '12px', height: '12px', borderRadius: '50%', background: i <= 3 ? '#22c55e' : '#333' }} />)}
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff' }}>120 points</div>
            </div>
          </motion.div>

          {/* Card 4: Vos données, enfin */}
          <motion.div custom={3} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={`${styles.card} ${styles.col4}`}>
            <div className={styles.googleMock}>
              <Star size={32} color="#fbbf24" fill="#fbbf24" />
              <div>
                <div className={styles.googleScore}>4.8</div>
                <div className={styles.googleStars}>★★★★★</div>
              </div>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#22c55e', marginBottom: '16px' }}>+34 avis ce mois</div>
            <h3 className={styles.cardTitle}>Vos données, enfin</h3>
            <p className={styles.cardDesc}>Nom, email, téléphone — captés automatiquement dès le premier passage. Collecte d'avis automatisée.</p>
          </motion.div>

          {/* Card 5: Multi-points de vente */}
          <motion.div custom={4} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={`${styles.card} ${styles.col4}`}>
            <h3 className={styles.cardTitle}>Multi-points de vente</h3>
            <p className={styles.cardDesc}>Un seul tableau de bord pour piloter tous vos établissements.</p>
            <div className={styles.dashMock}>
              <div className={styles.dashBox}>
                <div className={styles.dashBoxLabel}>Paris 11e</div>
                <div className={styles.dashBoxVal}>312</div>
                <div style={{ fontSize:'0.6rem', color:'#888' }}>clients actifs</div>
              </div>
              <div className={styles.dashBox}>
                <div className={styles.dashBoxLabel}>Lyon Centre</div>
                <div className={styles.dashBoxVal}>204</div>
                <div style={{ fontSize:'0.6rem', color:'#888' }}>clients actifs</div>
              </div>
              <div className={styles.dashBox}>
                <div className={styles.dashBoxLabel}>Bordeaux</div>
                <div className={styles.dashBoxVal}>178</div>
                <div style={{ fontSize:'0.6rem', color:'#888' }}>clients actifs</div>
              </div>
              <div className={styles.dashBox} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.5rem', color: '#444' }}>+</span>
              </div>
            </div>
          </motion.div>

          {/* Card 6: Votre commercial 7j/7 */}
          <motion.div custom={5} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={`${styles.card} ${styles.col12}`}>
            <div className={styles.bottomStrip}>
              <div className={styles.stripText}>
                <h3 className={styles.cardTitle}>Votre commercial 7j/7</h3>
                <p className={styles.cardDesc}>Offrez un café ou une remise de bienvenue. Valable 7 jours. Le client revient dans la semaine — et vous avez ses infos.</p>
              </div>
              <div className={styles.stripMocks}>
                <div className={styles.stripMock}>
                  <div className={styles.pushIconWrap}><Send size={16} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>Plat du jour dispo</div>
                    <div style={{ color: '#888', fontSize: '0.8rem' }}>3 tampons restants — passe nous voir.</div>
                  </div>
                  <div style={{ color: '#666', fontSize: '0.7rem' }}>Maintenant</div>
                </div>
                <div className={styles.stripMock}>
                  <div className={styles.pushIconWrap}><Bell size={16} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600 }}>Surprise avant vendredi</div>
                    <div style={{ color: '#888', fontSize: '0.8rem' }}>Vos points sont toujours là.</div>
                  </div>
                  <div style={{ color: '#666', fontSize: '0.7rem' }}>Il y a 2j</div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
