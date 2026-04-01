import { useParams } from 'react-router-dom'
import LoyaltyCard from '../components/LoyaltyCard/LoyaltyCard'
import styles from './CardPage.module.css'
import { motion } from 'framer-motion'
import { Smartphone } from 'lucide-react'

// Mock — replace with real API fetch when backend is wired
const MOCK_CARD = {
  tier: 'gold' as const,
  customerName: 'Youssef Benali',
  points: 1280,
  shopName: 'Boutique Demo',
}

export default function CardPage() {
  const { cardId } = useParams()

  return (
    <main className={styles.root}>
      <div className={styles.orb} />
      <motion.div
        className={styles.content}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className={styles.eyebrow}>
          <Smartphone size={14} /> Ma Carte Montam / بطاقتي
        </div>

        <LoyaltyCard
          tier={MOCK_CARD.tier}
          customerName={MOCK_CARD.customerName}
          points={MOCK_CARD.points}
          shopName={MOCK_CARD.shopName}
          cardId={`MNT-${(cardId || 'demo').slice(0, 6).toUpperCase()}`}
        />

        {/* QR Code — live from backend */}
        <div className={styles.qrSection}>
          <p className={styles.qrLabel}>Votre QR Code / رمز QR الخاص بك</p>
          <div className={styles.qrBox}>
            <img
              src={`/wallet/${cardId}/qr.png`}
              alt="QR Code"
              className={styles.qrImg}
              onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
            />
            <p className={styles.qrNote}>
              Se renouvelle automatiquement · يتجدد تلقائياً
            </p>
          </div>
        </div>

        {/* Wallet download */}
        <div className={styles.walletButtons}>
          <a
            href={`/wallet/${cardId}/pkpass`}
            className={styles.btnApple}
            id="download-apple-wallet"
          >
            🍎 Ajouter à Apple Wallet
          </a>
          <a
            href={`/wallet/${cardId}/google`}
            className={styles.btnGoogle}
            id="download-google-wallet"
          >
            🤖 Ajouter à Google Wallet
          </a>
        </div>
      </motion.div>
    </main>
  )
}
