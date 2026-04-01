import { motion } from 'framer-motion'
import { Crown, Star, Shield, Wifi } from 'lucide-react'
import styles from './LoyaltyCard.module.css'

interface LoyaltyCardProps {
  tier?: 'bronze' | 'silver' | 'gold'
  customerName?: string
  points?: number
  shopName?: string
  cardId?: string
  compact?: boolean
}

const TIER_CONFIG = {
  bronze: {
    gradient: 'linear-gradient(135deg, #3d1c00 0%, #7a3800 50%, #cd7f32 100%)',
    glow: 'rgba(205, 127, 50, 0.4)',
    badgeColor: '#cd7f32',
    icon: <Shield size={16} />,
    labelFr: 'Bronze',
    labelAr: 'برونز',
    sheen: 'rgba(205,127,50,0.15)',
  },
  silver: {
    gradient: 'linear-gradient(135deg, #1a1f2e 0%, #3d4660 50%, #8a95b0 100%)',
    glow: 'rgba(192, 192, 192, 0.3)',
    badgeColor: '#c0c0c0',
    icon: <Star size={16} />,
    labelFr: 'Argent',
    labelAr: 'فضي',
    sheen: 'rgba(192,192,192,0.12)',
  },
  gold: {
    gradient: 'linear-gradient(135deg, #2a1800 0%, #7a4800 50%, #ffd700 100%)',
    glow: 'rgba(255, 215, 0, 0.45)',
    badgeColor: '#ffd700',
    icon: <Crown size={16} />,
    labelFr: 'Or',
    labelAr: 'ذهبي',
    sheen: 'rgba(255,215,0,0.12)',
  },
}

export default function LoyaltyCard({
  tier = 'gold',
  customerName = 'Youssef Benali',
  points = 1280,
  shopName = 'Boutique Demo',
  cardId = 'MNT-A1B2',
  compact = false,
}: LoyaltyCardProps) {
  const cfg = TIER_CONFIG[tier]

  return (
    <motion.div
      className={`${styles.card} ${compact ? styles.compact : ''}`}
      style={{
        background: cfg.gradient,
        boxShadow: `0 16px 48px ${cfg.glow}, 0 4px 16px rgba(0,0,0,0.5)`,
      }}
      whileHover={compact ? {} : {
        scale: 1.03,
        rotateY: 3,
        rotateX: -2,
        transition: { type: 'spring', stiffness: 300, damping: 25 }
      }}
      layout
    >
      {/* Sheen overlay */}
      <div className={styles.sheen} style={{ background: `radial-gradient(circle at 20% 20%, ${cfg.sheen} 0%, transparent 60%)` }} />

      {/* Top row */}
      <div className={styles.top}>
        <div className={styles.shopName}>{shopName}</div>
        <div className={styles.tierBadge} style={{ color: cfg.badgeColor, borderColor: `${cfg.badgeColor}40` }}>
          {cfg.icon}
          <span>{cfg.labelFr}</span>
          <span className={styles.tierAr}> / {cfg.labelAr}</span>
        </div>
      </div>

      {/* Points display */}
      <div className={styles.pointsSection}>
        <div className={styles.pointsValue}>{points.toLocaleString()}</div>
        <div className={styles.pointsLabel}>
          Points / <span dir="rtl">نقاط</span>
        </div>
      </div>

      {/* Bottom row */}
      <div className={styles.bottom}>
        <div className={styles.cardHolder}>
          <div className={styles.cardHolderLabel}>Membre / العضو</div>
          <div className={styles.cardHolderName}>{customerName}</div>
        </div>
        <div className={styles.cardMeta}>
          <div className={styles.cardId}>{cardId}</div>
          <div className={styles.walletIcons}>
            <Wifi size={12} style={{ opacity: 0.6 }} />
          </div>
        </div>
      </div>

      {/* Subtle card lines (credit card texture) */}
      <div className={styles.chipArea}>
        <div className={styles.chip} />
      </div>
    </motion.div>
  )
}
