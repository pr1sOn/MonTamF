import React, { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Palette, Type, Image as ImageIcon, Sparkles, Check, User, Mail, MapPin, Calendar, Gift, Clock, CreditCard } from 'lucide-react'
import styles from './HowItWorks.module.css'

export default function HowItWorks() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    })
  }

  return (
    <section className={styles.section} id="how-it-works" ref={ref}>
      <div className="container">
        <div className={styles.sectionHeader}>
          <motion.h2 
            className={styles.sectionTitle}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            Comment ça marche ?
          </motion.h2>
        </div>

        <div className={styles.grid}>
          {/* Step 1 */}
          <motion.div custom={0} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={styles.card}>
            <div className={styles.visualArea}>
              <div className={styles.mockEditor}>
                <div className={styles.editorSidebar}>
                  <Palette className={styles.editorIcon} style={{ color: '#fff', opacity: 1 }} />
                  <Type className={styles.editorIcon} />
                  <ImageIcon className={styles.editorIcon} />
                  <Sparkles className={styles.editorIcon} />
                </div>
                <div className={styles.editorMain}>
                  <div className={styles.editorCard}>
                    <div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Café de Paris</div>
                      <div style={{ fontSize: '0.6rem', color: '#888' }}>Votre carte de fidélité</div>
                    </div>
                    <div className={styles.editorStamps}>
                      {[1,2,3,4,5,6,7,8].map(i => (
                        <div key={i} className={`${styles.editorStamp} ${i <= 5 ? styles.editorStampActive : ''}`}>
                          {i <= 5 && <Check size={12} color="#000" style={{ margin: '4px' }} />}
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem' }}>
                      <span style={{ color: '#888' }}>8ème offert</span>
                      <span>5 / 8</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.textArea}>
              <div className={styles.stepBadge}>Étape 01</div>
              <h3 className={styles.cardTitle}>On crée votre carte avec vous</h3>
              <p className={styles.cardDesc}>Un conseiller dédié vous accompagne : logo, couleurs, récompenses. Votre carte est prête en 24h.</p>
            </div>
          </motion.div>

          {/* Step 2 */}
          <motion.div custom={1} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={styles.card}>
            <div className={styles.visualArea}>
              <div className={styles.mockWalletPhone}>
                <motion.div 
                  className={styles.walletPass}
                  initial={{ y: -50, opacity: 0 }}
                  animate={inView ? { y: 0, opacity: 1 } : {}}
                  transition={{ delay: 0.6, duration: 0.8, type: 'spring' }}
                >
                  <div className={styles.walletPassTop}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 'bold' }}>Montam Pass</div>
                  </div>
                  <div className={styles.walletPassCheck}>
                    <Check size={16} />
                  </div>
                </motion.div>
                <div style={{ position: 'absolute', bottom: '60px', color: '#666', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CreditCard size={12} /> Apple Wallet ou Google Wallet
                </div>
              </div>
            </div>
            <div className={styles.textArea}>
              <div className={styles.stepBadge}>Étape 02</div>
              <h3 className={styles.cardTitle}>Le client l'ajoute à son Wallet</h3>
              <p className={styles.cardDesc}>Apple Wallet ou Google Wallet — zéro appli, zéro compte. 2 clics suffisent pour l'ajouter.</p>
            </div>
          </motion.div>

          {/* Step 3 */}
          <motion.div custom={2} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={styles.card}>
            <div className={styles.visualArea}>
              <div className={styles.mockCrm}>
                <div style={{ fontSize: '0.6rem', fontWeight: 'bold', color: '#888', letterSpacing: '1px' }}>FICHE CLIENT</div>
                <div className={styles.crmHeader}>
                  <div className={styles.crmAvatar}>
                    <User size={24} style={{ margin: '12px', color: '#666' }} />
                  </div>
                  <div>
                    <div className={styles.crmNameLine} style={{ background: 'transparent', height: 'auto', color: '#fff', fontSize: '1rem', fontWeight: 600 }}>Marie Lambert</div>
                    <div className={styles.crmSubLine} style={{ background: 'transparent', width: 'auto', color: '#888', fontSize: '0.7rem' }}>Première visite il y a 3 mois</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
                  <div style={{ background: '#1a1a1a', padding: '6px', borderRadius: '6px', fontSize: '0.65rem', color: '#aaa', display: 'flex', gap: '6px', alignItems: 'center' }}><Mail size={12} /> marie.l@gmail.com</div>
                  <div style={{ background: '#1a1a1a', padding: '6px', borderRadius: '6px', fontSize: '0.65rem', color: '#aaa', display: 'flex', gap: '6px', alignItems: 'center' }}><Calendar size={12} /> Anniversaire : 14 mars</div>
                </div>
                <div className={styles.crmStats} style={{ marginTop: 'auto' }}>
                  <div className={styles.crmStatBox}>
                    <div className={styles.crmStatVal}>12</div>
                    <div className={styles.crmStatLabel}>Visites</div>
                  </div>
                  <div className={styles.crmStatBox}>
                    <div className={styles.crmStatVal}>240</div>
                    <div className={styles.crmStatLabel}>Points</div>
                  </div>
                  <div className={styles.crmStatBox}>
                    <div className={styles.crmStatVal}>6j</div>
                    <div className={styles.crmStatLabel}>Dern. visite</div>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.textArea}>
              <div className={styles.stepBadge}>Étape 03</div>
              <h3 className={styles.cardTitle}>Vous récupérez ses coordonnées</h3>
              <p className={styles.cardDesc}>Nom, email, téléphone — captés automatiquement dès le premier passage grâce au Wallet.</p>
            </div>
          </motion.div>

          {/* Step 4 */}
          <motion.div custom={3} variants={cardVariants} initial="hidden" animate={inView ? "visible" : "hidden"} className={styles.card}>
            <div className={styles.visualArea}>
              <div className={styles.mockPushes}>
                <motion.div 
                  className={styles.pushBubble}
                  initial={{ x: 50, opacity: 0 }}
                  animate={inView ? { x: 0, opacity: 1 } : {}}
                  transition={{ delay: 0.8, duration: 0.5 }}
                >
                  <div className={styles.pushIcon}><Gift size={18} /></div>
                  <div className={styles.pushContent}>
                    <h4>Récompense débloquée !</h4>
                    <p>Votre 8ème café est offert. Montrez cette notification en caisse.</p>
                  </div>
                </motion.div>
                <motion.div 
                  className={styles.pushBubble}
                  initial={{ x: 50, opacity: 0 }}
                  animate={inView ? { x: 0, opacity: 1 } : {}}
                  transition={{ delay: 1.1, duration: 0.5 }}
                >
                  <div className={styles.pushIcon}><Clock size={18} /></div>
                  <div className={styles.pushContent}>
                    <h4>On ne vous a pas vu depuis 2 semaines</h4>
                    <p>Votre prochain passage vous rapproche de la récompense.</p>
                  </div>
                </motion.div>
              </div>
            </div>
            <div className={styles.textArea}>
              <div className={styles.stepBadge}>Étape 04</div>
              <h3 className={styles.cardTitle}>Le bon message au bon moment</h3>
              <p className={styles.cardDesc}>Notifications push gratuites et illimitées — là où 200 SMS vous coûteraient chers à chaque fois.</p>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
