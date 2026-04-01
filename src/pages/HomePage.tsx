import { useRef } from 'react'
import Hero from '../components/Hero/Hero'
import BentoGrid from '../components/BentoGrid/BentoGrid'
import WalletReveal from '../components/WalletReveal/WalletReveal'
import LoyaltyCard from '../components/LoyaltyCard/LoyaltyCard'
import PricingSection from '../components/PricingSection/PricingSection'
import HowItWorks from '../components/HowItWorks/HowItWorks'
import MarketingFeatures from '../components/MarketingFeatures/MarketingFeatures'
import Calculator from '../components/Calculator/Calculator'
import styles from './HomePage.module.css'
import { motion, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

// PartnerFlow is rendered at App level — we just need to open it via URL state
// We bubble up via a custom event so HomePage doesn't need direct prop drilling
function openPartnerModal() {
  window.dispatchEvent(new CustomEvent('montam:openPartner'))
}

function DemoSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="demo" ref={ref} className={styles.demoSection}>
      <div className="container">
        <div className={styles.demoGrid}>
          {/* Left: Text */}
          <motion.div
            className={styles.demoText}
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.sectionTag}>Demo Interactive</div>
            <h2 className={styles.demoTitle}>
              Votre carte, dans le{' '}
              <span className="accent-gradient-text">téléphone de vos clients.</span>
            </h2>
            <p className={styles.demoSubtitle} dir="rtl">
              بطاقتك في هاتف عملائك.
            </p>
            <p className={styles.demoDesc}>
              Chaque tirage sur la carte révèle le niveau du client — Bronze, Argent ou Or.
              Les gradients et icônes changent selon le statut, en temps réel.
            </p>
            <div className={styles.tierSwitcher}>
              {(['bronze', 'silver', 'gold'] as const).map(t => (
                <Link
                  key={t}
                  to={`/join/demo`}
                  className={styles.tierChip}
                  data-tier={t}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Link>
              ))}
            </div>
            <Link to="/join/demo" className={styles.demoCta} id="demo-join-btn">
              Essayer maintenant <ArrowRight size={16} />
            </Link>
          </motion.div>

          {/* Right: Cards demo */}
          <motion.div
            className={styles.cardsStack}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.cardBehind}>
              <LoyaltyCard tier="silver" customerName="Fatima Zahra" points={520} shopName="Demo" />
            </div>
            <div className={styles.cardFront}>
              <LoyaltyCard tier="gold" customerName="Youssef Benali" points={1280} shopName="Demo" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function WalletSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="wallet" ref={ref} className={styles.walletSection}>
      <div className="container">
        <div className={styles.walletGrid}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <WalletReveal tier="gold" customerName="Youssef B." points={1280} shopName="Montam" />
          </motion.div>
          <motion.div
            className={styles.walletText}
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.sectionTag}>Apple & Google Wallet</div>
            <h2 className={styles.walletTitle}>
              La carte qui vit dans le téléphone.{' '}
              <span className="accent-gradient-text">Même hors ligne.</span>
            </h2>
            <p className={styles.walletDesc}>
              Génération automatique de .pkpass (Apple) et Google Wallet JWT.
              La carte se met à jour en temps réel via APNs quand les points changent.
              Le QR expire toutes les 5 minutes pour bloquer les captures d'écran frauduleuses.
            </p>
            <p className={styles.walletDescAr} dir="rtl">
              توليد تلقائي لـ .pkpass (Apple) وGoogle Wallet JWT. تتحدث البطاقة في الوقت الفعلي.
            </p>
            <div className={styles.walletFeatures}>
              {['Géofencing lock-screen', 'APNs push sécurisé', 'QR HMAC anti-fraude', 'iOS & Android'].map(f => (
                <div key={f} className={styles.walletFeature}>
                  <span className={styles.walletFeatureDot} />
                  {f}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function FinalCTA() {
  return (
    <section className={styles.ctaSection} id="contact">
      <div className="container">
        <div className={styles.ctaBox}>
          <div className={styles.ctaGlow} />
          <h2 className={styles.ctaTitle}>Prêt à transformer votre fidélité ?</h2>
          <p className={styles.ctaTitleAr} dir="rtl">هل أنت مستعد لتحويل برنامج ولائك؟</p>
          <p className={styles.ctaDesc}>
            Rejoignez les commerçants qui font confiance à Montam pour fidéliser leurs clients.
            <br />انضم إلى التجار الذين يثقون في Montam.
          </p>
          <button className={styles.ctaBtn} onClick={openPartnerModal} id="final-cta-btn">
            Devenir Partenaire — كن شريكاً <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <main>
      <Hero onPartnerClick={openPartnerModal} />
      <HowItWorks />
      <MarketingFeatures />
      <DemoSection />
      <WalletSection />
      <BentoGrid />
      <Calculator onPartnerClick={openPartnerModal} />
      <PricingSection onPartnerClick={openPartnerModal} />
      <FinalCTA />
    </main>
  )
}
