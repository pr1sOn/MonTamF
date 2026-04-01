import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Check, Star, Zap, Crown } from 'lucide-react'
import styles from './PricingSection.module.css'

const PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Remplacez la carte tampon.',
    price: '250',
    period: 'mois',
    icon: <Zap size={22} />,
    color: '#7c6fff',
    colorMuted: 'rgba(124,111,255,0.12)',
    colorBorder: 'rgba(124,111,255,0.3)',
    popular: false,
    why: "Moins cher qu'un abonnement fibre. Le gérant ne réfléchit même pas avant de dire oui.",
    whyIcon: '💡',
    features: [
      '1 boutique (localisation unique)',
      'Cartes Wallet Apple & Google illimitées',
      'Système "Scannez 10 fois, 1 offert"',
      'Scanner web pour le serveur (PWA)',
      'QR Code anti-fraude',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    tagline: 'Faites revenir vos clients plus souvent.',
    price: '450',
    period: 'mois',
    icon: <Star size={22} />,
    color: '#00e5ff',
    colorMuted: 'rgba(0,229,255,0.1)',
    colorBorder: 'rgba(0,229,255,0.35)',
    popular: true,
    why: "L'offre équilibre. Vous gagnez plus de marge et voyez un vrai impact marketing.",
    whyIcon: '🚀',
    features: [
      'Jusqu\'à 3 boutiques',
      'Notifications Push sur l\'écran verrouillé',
      'Geofencing : la carte s\'affiche en passant devant',
      'Statistiques de base (scans par jour)',
      'Tout ce qui est inclus dans Starter',
    ],
  },
  {
    id: 'pro',
    name: 'Pro / VIP',
    tagline: 'Automatisez votre marketing.',
    price: '800',
    priceMax: '1 000',
    period: 'mois',
    icon: <Crown size={22} />,
    color: '#ffd700',
    colorMuted: 'rgba(255,215,0,0.1)',
    colorBorder: 'rgba(255,215,0,0.35)',
    popular: false,
    why: 'Conçu pour les franchises et Spas. Support prioritaire inclus.',
    whyIcon: '👑',
    features: [
      'Boutiques illimitées',
      'Intégration WhatsApp API',
      'Message de bienvenue automatique',
      'Rappels clients ("Ça fait 15 jours...")',
      'Data Analytics avancée',
      'Top 10 clients & panier moyen',
      'Support prioritaire',
    ],
  },
]

interface PricingSectionProps {
  onPartnerClick: () => void
}

export default function PricingSection({ onPartnerClick }: PricingSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <section id="programme" ref={ref} className={styles.section}>
      <div className="container">
        {/* Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className={styles.tag}>Nos offres</div>
          <h2 className={styles.title}>
            Choisissez votre{' '}
            <span className="accent-gradient-text">plan Montam.</span>
          </h2>
          <p className={styles.subtitle}>
            Des tarifs pensés pour le marché marocain. Sans engagement, sans surprise.
          </p>
        </motion.div>

        {/* Cards */}
        <div className={styles.grid}>
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              id={`plan-${plan.id}`}
              className={`${styles.card} ${plan.popular ? styles.cardPopular : ''}`}
              initial={{ opacity: 0, y: 32 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{
                borderColor: plan.popular ? plan.color : undefined,
                boxShadow: plan.popular ? `0 0 40px ${plan.colorMuted}, 0 8px 32px rgba(0,0,0,0.5)` : undefined,
              }}
            >
              {plan.popular && (
                <div className={styles.popularBadge} style={{ background: plan.color }}>
                  ⭐ Le plus populaire
                </div>
              )}

              {/* Glow blob */}
              <div
                className={styles.glow}
                style={{ background: `radial-gradient(circle at 0% 0%, ${plan.colorMuted} 0%, transparent 65%)` }}
              />

              {/* Icon + Name */}
              <div className={styles.planTop}>
                <div
                  className={styles.planIcon}
                  style={{ color: plan.color, background: plan.colorMuted, borderColor: plan.colorBorder }}
                >
                  {plan.icon}
                </div>
                <div>
                  <div className={styles.planName}>{plan.name}</div>
                  <div className={styles.planTagline}>{plan.tagline}</div>
                </div>
              </div>

              {/* Price */}
              <div className={styles.priceRow}>
                <span className={styles.price} style={{ color: plan.popular ? plan.color : undefined }}>
                  {plan.price}
                  {plan.priceMax && <span className={styles.priceRange}> – {plan.priceMax}</span>}
                </span>
                <span className={styles.priceCurrency}>DH</span>
                <span className={styles.pricePer}>/{plan.period}</span>
              </div>

              {/* Divider */}
              <div className={styles.divider} style={{ background: plan.colorBorder }} />

              {/* Features */}
              <ul className={styles.features}>
                {plan.features.map((f, j) => (
                  <li key={j} className={styles.feature}>
                    <span className={styles.checkIcon} style={{ color: plan.color }}>
                      <Check size={14} strokeWidth={3} />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              {/* Why it works */}
              <div className={styles.whyBox} style={{ borderColor: plan.colorBorder, background: plan.colorMuted }}>
                <span className={styles.whyIcon}>{plan.whyIcon}</span>
                <p className={styles.whyText}>{plan.why}</p>
              </div>

              {/* CTA */}
              <button
                id={`btn-plan-${plan.id}`}
                className={styles.planCta}
                style={{
                  background: plan.popular ? plan.color : 'transparent',
                  borderColor: plan.color,
                  color: plan.popular ? '#000' : plan.color,
                  boxShadow: plan.popular ? `0 6px 24px ${plan.colorMuted}` : 'none',
                }}
                onClick={onPartnerClick}
              >
                Commencer avec {plan.name}
              </button>
            </motion.div>
          ))}
        </div>

        {/* Bottom note */}
        <motion.p
          className={styles.note}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 }}
        >
          Sans engagement · Installation incluse · Support en français et arabe
        </motion.p>
      </div>
    </section>
  )
}
