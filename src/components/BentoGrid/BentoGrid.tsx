import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import {
  Shield, Zap, Smartphone, BarChart3, Globe, Lock, Radio, Gift
} from 'lucide-react'
import styles from './BentoGrid.module.css'

const FEATURES = [
  {
    id: 'kill-switch',
    title: 'Kill Switch',
    titleAr: 'مفتاح الإيقاف الفوري',
    desc: "Activez ou désactivez votre programme en un clic. Protégé par Redis avec un cache de 60 secondes.",
    descAr: "فعّل أو أوقف برنامجك بنقرة واحدة. محمي بـ Redis بذاكرة تخزين مؤقت لمدة 60 ثانية.",
    icon: <Zap size={22} />,
    size: 'large',
    accent: '#7c6fff',
  },
  {
    id: 'pii-vault',
    title: 'PII Vault AES-256',
    titleAr: 'خزنة البيانات الشخصية',
    desc: "Téléphone et date de naissance chiffrés avec Fernet AES-256 + HKDF avant toute écriture en base.",
    descAr: "يُشفَّر الهاتف وتاريخ الميلاد بـ AES-256 قبل أي كتابة في قاعدة البيانات.",
    icon: <Lock size={22} />,
    size: 'normal',
    accent: '#22c55e',
  },
  {
    id: 'hmac-qr',
    title: 'QR Anti-Fraude',
    titleAr: 'رمز QR مضاد للاحتيال',
    desc: "Chaque QR porte une signature HMAC-SHA256 + horodatage. Les captures d'écran expirent en 5 min.",
    descAr: "يحمل كل رمز QR توقيع HMAC-SHA256. لقطات الشاشة تنتهي صلاحيتها خلال 5 دقائق.",
    icon: <Shield size={22} />,
    size: 'normal',
    accent: '#f59e0b',
  },
  {
    id: 'apple-google-wallet',
    title: 'Apple & Google Wallet',
    titleAr: 'محفظة Apple و Google',
    desc: "Pass natif dans le téléphone du client. Mise à jour en temps réel via APNs quand les points changent.",
    descAr: "بطاقة أصلية في هاتف العميل، تُحدَّث فورياً عبر APNs عند تغيير النقاط.",
    icon: <Smartphone size={22} />,
    size: 'large',
    accent: '#60a5fa',
  },
  {
    id: 'analytics',
    title: 'Analytics & Rétention',
    titleAr: 'التحليلات والاستبقاء',
    desc: "Vue SQL des clients inactifs +14j. Campagne SMS 'Nous vous manquez' automatisée via Twilio.",
    descAr: "عرض SQL للعملاء غير النشطين +14 يوماً. حملة SMS آلية عبر Twilio للاستعادة.",
    icon: <BarChart3 size={22} />,
    size: 'normal',
    accent: '#a78bfa',
  },
  {
    id: 'multi-tenant',
    title: 'Multi-Tenant RBAC',
    titleAr: 'تعدد المستأجرين',
    desc: "Isolation totale par boutique via Supabase RLS. 4 rôles : super_admin, owner, staff, customer.",
    descAr: "عزل كامل لكل متجر عبر Supabase RLS. 4 أدوار: مدير، مالك، موظف، عميل.",
    icon: <Globe size={22} />,
    size: 'normal',
    accent: '#34d399',
  },
  {
    id: 'geofencing',
    title: 'Géofencing',
    titleAr: 'الموقع الجغرافي',
    desc: "La carte apparaît sur l'écran de verrouillage quand le client s'approche de votre boutique.",
    descAr: "تظهر البطاقة على شاشة القفل عندما يقترب العميل من متجرك.",
    icon: <Radio size={22} />,
    size: 'normal',
    accent: '#fb923c',
  },
  {
    id: 'tiers',
    title: 'Tiers Bronze / Argent / Or',
    titleAr: 'مستويات الولاء',
    desc: "Progression automatique selon les points. Gradients, icônes et notifications dynamiques par tier.",
    descAr: "ترقي تلقائي حسب النقاط مع تدرجات ألوان وأيقونات ديناميكية لكل مستوى.",
    icon: <Gift size={22} />,
    size: 'normal',
    accent: '#ffd700',
  },
]

const cardVariants = {
  hidden: { opacity: 0, y: 32, scale: 0.96 },
  visible: (i: number) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.6, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }
  })
}

export default function BentoGrid() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="features" ref={ref}>
      <div className="container">
        {/* Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className={styles.sectionTag}>Fonctionnalités / المميزات</div>
          <h2 className={styles.sectionTitle}>
            Tout ce dont vous avez besoin,{' '}
            <span className="accent-gradient-text">déjà intégré.</span>
          </h2>
          <p className={styles.sectionSubtitle}>
            De la sécurité militaire au design premium — Montam couvre chaque détail.
            <br />
            <span dir="rtl">من الأمان العسكري إلى التصميم المتميز — Montam يغطي كل التفاصيل.</span>
          </p>
        </motion.div>

        {/* Grid */}
        <div className={styles.grid}>
          {FEATURES.map((feat, i) => (
            <motion.div
              key={feat.id}
              id={`feature-${feat.id}`}
              className={`${styles.card} ${feat.size === 'large' ? styles.cardLarge : ''}`}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
              whileHover={{
                y: -4,
                transition: { type: 'spring', stiffness: 300, damping: 25 }
              }}
            >
              {/* Glow accent */}
              <div
                className={styles.cardGlow}
                style={{ background: `radial-gradient(circle at 0% 0%, ${feat.accent}20 0%, transparent 60%)` }}
              />

              {/* Icon */}
              <div className={styles.iconWrap} style={{ color: feat.accent, borderColor: `${feat.accent}30`, background: `${feat.accent}0f` }}>
                {feat.icon}
              </div>

              {/* Content */}
              <div className={styles.content}>
                <h3 className={styles.cardTitle}>{feat.title}</h3>
                <p className={styles.cardTitleAr} dir="rtl">{feat.titleAr}</p>
                <p className={styles.cardDesc}>{feat.desc}</p>
                <p className={styles.cardDescAr} dir="rtl">{feat.descAr}</p>
              </div>

              {/* Accent line */}
              <div className={styles.accentLine} style={{ background: feat.accent }} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
