import { motion, useAnimation, useSpring, useTransform, useMotionValue } from 'framer-motion'
import { useEffect } from 'react'
import LoyaltyCard from '../LoyaltyCard/LoyaltyCard'
import styles from './WalletReveal.module.css'

interface WalletRevealProps {
  tier?: 'bronze' | 'silver' | 'gold'
  customerName?: string
  points?: number
  shopName?: string
  trigger?: boolean
}

export default function WalletReveal({
  tier = 'gold',
  customerName = 'Youssef Benali',
  points = 1280,
  shopName = 'Demo Store',
  trigger = false,
}: WalletRevealProps) {
  const controls = useAnimation()
  const rotateX = useMotionValue(15)
  const rotateXSpring = useSpring(rotateX, { stiffness: 200, damping: 25 })
  const cardY = useMotionValue(100)
  const cardYSpring = useSpring(cardY, { stiffness: 120, damping: 18 })
  const cardOpacity = useMotionValue(0)

  useEffect(() => {
    const runReveal = async () => {
      // 1. Wallet rocks forward
      await controls.start({ rotateX: 25, transition: { duration: 0.4, ease: 'easeOut' } })
      // 2. Card slides up
      cardY.set(100)
      cardOpacity.set(0)
      await controls.start({ rotateX: 10, transition: { duration: 0.3 } })
      cardY.set(-20)
      cardOpacity.set(1)
      // 3. Wallet closes
      await new Promise(r => setTimeout(r, 200))
      await controls.start({ rotateX: 15, transition: { type: 'spring', stiffness: 200, damping: 20 } })
    }

    if (trigger) {
      runReveal()
    } else {
      // Default idle animation
      controls.start({
        rotateX: [15, 18, 15],
        transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' }
      })
      cardY.set(0)
      cardOpacity.set(1)
    }
  }, [trigger])

  return (
    <div className={styles.scene}>
      {/* 3D wallet body */}
      <motion.div
        className={styles.wallet}
        animate={controls}
        style={{ perspective: 1000, rotateX: rotateXSpring }}
        whileHover={{ rotateX: 8, scale: 1.02, transition: { duration: 0.3 } }}
      >
        {/* Wallet back flap */}
        <div className={styles.walletBack}>
          <div className={styles.walletLogo}>M</div>
          <div className={styles.walletStraps}>
            <div className={styles.strap} />
            <div className={styles.strap} />
          </div>
        </div>

        {/* Card sliding out */}
        <motion.div
          className={styles.cardSlot}
          style={{ y: cardYSpring, opacity: cardOpacity }}
        >
          <LoyaltyCard
            tier={tier}
            customerName={customerName}
            points={points}
            shopName={shopName}
            compact
          />
        </motion.div>

        {/* Wallet front flap (open) */}
        <div className={styles.walletFront}>
          <div className={styles.walletSlotLines}>
            <div className={styles.slotLine} />
            <div className={styles.slotLine} />
          </div>
        </div>
      </motion.div>

      {/* Reflection / shadow */}
      <div className={styles.shadow} />
    </div>
  )
}
