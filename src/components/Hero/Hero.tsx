import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Shield, Smartphone, Zap } from 'lucide-react'
import styles from './Hero.module.css'

interface HeroProps {
  onPartnerClick: () => void
}

const TRUST_BADGES = [
  { icon: <Smartphone size={14} />, label: 'Apple & Google Wallet' },
  { icon: <Shield size={14} />, label: 'QR Anti-Fraude' },
  { icon: <Zap size={14} />, label: 'Sans application à installer' },
]

export default function Hero({ onPartnerClick }: HeroProps) {
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } }
  }

  const wordVariants = {
    hidden: { opacity: 0, y: 40, filter: 'blur(8px)' },
    visible: {
      opacity: 1, y: 0, filter: 'blur(0px)',
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
    }
  }

  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } }
  }

  return (
    <section className={styles.hero} ref={heroRef} id="hero">
      <div className={styles.orb1} aria-hidden />
      <div className={styles.orb2} aria-hidden />

      <motion.div className={styles.content} style={{ y, opacity }}>
        {/* Eyebrow */}
        <motion.div
          className={styles.eyebrow}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <span className={styles.eyebrowDot} />
          Fidélisation digitale — Maroc
        </motion.div>

        {/* Headline */}
        <h1 className={styles.headline}>
          <motion.span
            className={styles.headlineInner}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {['La carte de fidélité', 'qui vit dans', 'leur téléphone.'].map((word, i) => (
              <motion.span key={i} variants={wordVariants} className={styles.headlineWord}>
                {i === 0
                  ? <span className="accent-gradient-text">{word}</span>
                  : word}
              </motion.span>
            ))}
          </motion.span>
        </h1>

        {/* Subtitle */}
        <motion.p
          className={styles.subtitle}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.8 }}
        >
          Remplacez les tampons en papier par une carte digitale Apple & Google Wallet.
          Fidélisez, analysez, et faites revenir vos clients — à partir de 250 DH/mois.
        </motion.p>

        {/* CTAs — two clear buttons */}
        <motion.div
          className={styles.ctas}
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 1.0 }}
        >
          <button
            id="hero-devenir-partenaire-btn"
            className={styles.ctaPrimary}
            onClick={onPartnerClick}
          >
            Devenir Partenaire
            <span className={styles.ctaArrow}>→</span>
          </button>
          <a
            href="#programme"
            id="hero-decouvrir-btn"
            className={styles.ctaSecondary}
          >
            Découvrir le programme
          </a>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          className={styles.badges}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3, duration: 0.6 }}
        >
          {TRUST_BADGES.map((b, i) => (
            <div key={i} className={styles.badge}>
              {b.icon}
              <span>{b.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className={styles.scrollIndicator}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.8 }}
      >
        <motion.div
          className={styles.scrollDot}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </section>
  )
}
