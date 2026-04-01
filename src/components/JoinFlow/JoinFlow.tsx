import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Phone, Calendar, User, KeyRound, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import WalletReveal from '../WalletReveal/WalletReveal'
import styles from './JoinFlow.module.css'
import { supabase } from '../../lib/supabase'

type Step = 'phone' | 'details' | 'success' | 'deactivated' | 'loading'

interface JoinResult {
  card_id: string
  tier: 'bronze' | 'silver' | 'gold'
  points: number
  message_fr: string
  message_ar: string
  wallet_apple_url: string
  wallet_google_url: string
}

const stepVariants = {
  enter:  { opacity: 0, x: 30, filter: 'blur(4px)' },
  center: { opacity: 1, x: 0,  filter: 'blur(0px)', transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  exit:   { opacity: 0, x: -30, filter: 'blur(4px)', transition: { duration: 0.25 } }
}

export default function JoinFlow() {
  const { shopSlug } = useParams<{ shopSlug: string }>()
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>('loading')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [shopData, setShopData] = useState<any>(null)

  const [phone, setPhone]     = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName]   = useState('')
  const [dob, setDob]         = useState('')
  const [lang, setLang]       = useState<'fr' | 'ar'>('fr')
  const [result, setResult]   = useState<JoinResult | null>(null)
  const [walletTrigger, setWalletTrigger] = useState(false)

  // Fetch specific shop data to build the Multi-Tenant view dynamically
  useEffect(() => {
    const fetchShop = async () => {
      if (!shopSlug) return
      
      // If it's the demo slug, load generic generic data
      if (shopSlug === 'demo') {
         setShopData({
             company_name: "Demo Café",
             primary_color: "#7c6fff",
             logo_text: "Demo Café",
             welcome_message: "Bienvenue ! Vous avez 10 points de bienvenue 🎉"
         })
         setStep('phone')
         return
      }

      try {
        const { data, error } = await supabase.from('shops').select('*').eq('slug', shopSlug).single()
        
        if (error || !data) {
          // Shop not found in DB
          setStep('deactivated')
        } else if (data.status !== 'active') {
          // Shop killed by Admin
          setStep('deactivated')
        } else {
          setShopData(data)
          setStep('phone')
        }
      } catch (err) {
        console.error("Failed to load shop", err)
        setStep('deactivated')
      }
    }
    fetchShop()
  }, [shopSlug])

  const handleSendPhone = async () => {
    if (!phone.match(/^\+?[0-9]{8,15}$/)) {
      setError('Numéro invalide / رقم غير صالح')
      return
    }
    setError('')
    setStep('details')
  }

  const handleJoin = async () => {
    if (!firstName || !lastName || !dob) {
      setError('Veuillez remplir tous les champs / يرجى ملء جميع الحقول')
      return
    }
    setError('')
    setLoading(true)
    
    try {
      // Insert new customer mapped to this shop strictly via Supabase
      const customerId = Math.random().toString(36).substr(2, 9)
      
      if (shopSlug !== 'demo') {
        const { error: insertErr } = await supabase.from('customers').insert([{
           id: customerId,
           shop_id: shopData.id,
           first_name: firstName,
           last_name: lastName,
           phone: phone,
           dob: dob,
           points: 10, // Initial bonus
           tier: 'bronze'
        }])
        if (insertErr) console.error("Could not insert customer:", insertErr)
      }

      // Instead of an Apple Wallet mockup, we wait here until we build the real Node API
      // I am setting placeholder real links here for Google Wallet testing later.
      const mockResult: JoinResult = {
        card_id: customerId,
        tier: 'bronze',
        points: 10,
        message_fr: shopData?.welcome_message || 'Bienvenue ! Vous avez 10 points de bienvenue 🎉',
        message_ar: 'مرحباً! لديك 10 نقاط ترحيب 🎉',
        wallet_apple_url: '#',
        // In Phase 4, this URL will hit our FastAPI to generate Google Wallet JWT.
        wallet_google_url: `/api/wallet/google/${shopSlug}/${customerId}` 
      }

      await new Promise(r => setTimeout(r, 1000))
      setResult(mockResult)
      setStep('success')
      setTimeout(() => setWalletTrigger(true), 400)
    } finally {
      setLoading(false)
    }
  }

  const stepNumber = { loading: 0, phone: 1, details: 2, success: 3, deactivated: 0 }[step]

  // Multi-Tenant Dynamic CSS overrides for the Shop
  const themeStyles = shopData?.primary_color ? {
    '--color-accent': shopData.primary_color,
    '--color-accent-glow': `${shopData.primary_color}40`,
    '--color-accent-muted': `${shopData.primary_color}15`,
    '--color-accent-border': `${shopData.primary_color}30`,
  } as React.CSSProperties : {}

  return (
    <div className={styles.root} style={themeStyles}>
      {/* Ambient background using dynamic color */}
      <div 
        className={styles.orb} 
        aria-hidden 
        style={shopData?.primary_color ? { background: `radial-gradient(circle, ${shopData.primary_color}15 0%, transparent 70%)` } : {}}
      />

      {/* Dynamic Logo Text */}
      {(step === 'phone' || step === 'details') && shopData?.logo_text && (
         <motion.div 
           initial={{ opacity: 0, y: -10 }} 
           animate={{ opacity: 1, y: 0 }} 
           style={{ marginBottom: '1rem', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-text-primary)' }}
         >
           {shopData.logo_text}
         </motion.div>
      )}

      {step !== 'success' && step !== 'deactivated' && step !== 'loading' && (
        <div className={styles.progressBar}>
          {[1, 2].map(n => (
            <div key={n} className={`${styles.progressStep} ${stepNumber >= n ? styles.progressActive : ''}`} />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* ── LOADING ── */}
        {step === 'loading' && (
          <motion.div key="loading" className={styles.card} variants={stepVariants} initial="enter" animate="center" exit="exit" style={{ alignItems: 'center' }}>
             <Loader2 size={32} className={styles.spin} style={{ color: 'var(--color-text-tertiary)' }} />
          </motion.div>
        )}

        {/* ── DEACTIVATED / NOT FOUND ── */}
        {step === 'deactivated' && (
          <motion.div key="deactivated" className={styles.card} variants={stepVariants} initial="enter" animate="center" exit="exit">
            <XCircle size={48} className={styles.errorIcon} />
            <h2 className={styles.cardTitle}>Boutique introuvable ou désactivée</h2>
            <p className={styles.cardTitleAr} dir="rtl">المتجر غير موجود أو غير نشط</p>
            <p className={styles.desc}>
              Cette boutique n'est pas disponible pour le moment. Veuillez vérifier le lien.
            </p>
            <button className={styles.ghost} onClick={() => navigate('/')}>Retour à l'accueil</button>
          </motion.div>
        )}

        {/* ── PHONE ── */}
        {step === 'phone' && (
          <motion.div key="phone" className={styles.card} variants={stepVariants} initial="enter" animate="center" exit="exit">
            <div className={styles.stepLabel}>Étape 1 / 2 — المرحلة 1</div>
            <div className={styles.iconCircle}><Phone size={22} /></div>
            <h2 className={styles.cardTitle}>Votre numéro de téléphone</h2>
            <p className={styles.cardTitleAr} dir="rtl">رقم هاتفك</p>

            <div className={styles.langToggle}>
              <button className={lang === 'fr' ? styles.langActive : styles.langBtn} onClick={() => setLang('fr')}>FR</button>
              <button className={lang === 'ar' ? styles.langActive : styles.langBtn} onClick={() => setLang('ar')}>AR</button>
            </div>

            <input
              id="input-phone"
              type="tel"
              className={styles.input}
              placeholder="+212 6XX XXX XXX"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSendPhone()}
            />

            {error && <p className={styles.error}>{error}</p>}

            <button id="btn-send-otp" className={styles.primary} onClick={handleSendPhone} disabled={loading}>
              {loading ? <Loader2 size={18} className={styles.spin} /> : 'Continuer'}
              {!loading && <span className={styles.btnAr}> / متابعة</span>}
            </button>
          </motion.div>
        )}

        {/* ── DETAILS ── */}
        {step === 'details' && (
          <motion.div key="details" className={styles.card} variants={stepVariants} initial="enter" animate="center" exit="exit">
            <div className={styles.stepLabel}>Étape 2 / 2 — المرحلة 2</div>
            <div className={styles.iconCircle}><User size={22} /></div>
            <h2 className={styles.cardTitle}>Vos informations</h2>
            <p className={styles.cardTitleAr} dir="rtl">معلوماتك الشخصية</p>

            <div className={styles.row}>
              <input id="input-first-name" type="text" className={styles.input} placeholder="Prénom / الاسم" value={firstName} onChange={e => setFirstName(e.target.value)} />
              <input id="input-last-name" type="text" className={styles.input} placeholder="Nom / اللقب" value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>

            <div className={styles.inputGroup}>
              <Calendar size={16} className={styles.inputIcon} />
              <input id="input-dob" type="date" className={`${styles.input} ${styles.inputWithIcon}`} value={dob} onChange={e => setDob(e.target.value)} />
            </div>

            <p className={styles.privacyNote}>
              🔒 Données protégées · Jamais revendues
            </p>

            {error && <p className={styles.error}>{error}</p>}

            <button id="btn-join" className={styles.primary} onClick={handleJoin} disabled={loading}>
              {loading ? <Loader2 size={18} className={styles.spin} /> : "Rejoindre le programme / انضم الآن"}
            </button>
            <button className={styles.ghost} onClick={() => setStep('phone')}>← Retour</button>
          </motion.div>
        )}

        {/* ── SUCCESS ── */}
        {step === 'success' && result && (
          <motion.div key="success" className={styles.successScreen} variants={stepVariants} initial="enter" animate="center" exit="exit">
            <CheckCircle size={48} className={styles.successIcon} />
            <h2 className={styles.cardTitle}>{shopData?.logo_text || 'Bienvenue !'}</h2>

            <div className={styles.walletRevealWrapper}>
              <WalletReveal
                tier={result.tier}
                customerName={`${firstName} ${lastName}`}
                points={result.points}
                shopName={shopData?.company_name || shopSlug || 'Montam'}
                trigger={walletTrigger}
              />
            </div>

            <p className={styles.successMsg}>{lang === 'fr' ? result.message_fr : result.message_ar}</p>

            <div className={styles.walletButtons}>
              <a href={result.wallet_google_url} className={styles.walletBtnGoogle} id="btn-add-google">
                <span>🤖</span> Google Wallet
              </a>
              <a href={result.wallet_apple_url} className={styles.walletBtnApple} id="btn-add-apple">
                <span>🍎</span> Apple Wallet
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
