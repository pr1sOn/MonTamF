import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronRight, ChevronLeft, Calendar, Clock, CheckCircle, Building2, Users, Store, Loader2 } from 'lucide-react'
import styles from './PartnerFlow.module.css'
import { supabase } from '../../lib/supabase'

// ─────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────

interface BookingSlot {
  date: string      // "2026-04-05"
  time: string      // "10:00"
  label: string     // "Dimanche 5 Avril à 10h00"
}

interface FormData {
  businessType: string
  customersPerDay: string
  currentLoyalty: string
  planInterest: string
  contactName: string
  contactPhone: string
  contactEmail: string
  selectedSlot: BookingSlot | null
}

const BUSINESS_TYPES = [
  { value: 'restaurant', label: '🍽️ Restaurant / Café', icon: '🍽️' },
  { value: 'spa', label: '💆 Spa / Salon de beauté', icon: '💆' },
  { value: 'boutique', label: '👗 Boutique / Prêt-à-porter', icon: '👗' },
  { value: 'epicerie', label: '🛒 Épicerie / Superette', icon: '🛒' },
  { value: 'pharmacie', label: '💊 Pharmacie / Parapharmacie', icon: '💊' },
  { value: 'franchise', label: '🏢 Franchise (plusieurs boutiques)', icon: '🏢' },
  { value: 'autre', label: '🔹 Autre', icon: '🔹' },
]

const CUSTOMER_RANGES = [
  { value: '<30', label: 'Moins de 30 clients / jour' },
  { value: '30-80', label: '30 à 80 clients / jour' },
  { value: '80-200', label: '80 à 200 clients / jour' },
  { value: '200+', label: 'Plus de 200 clients / jour' },
]

const LOYALTY_CURRENT = [
  { value: 'paper', label: '📋 Carte tampon en papier' },
  { value: 'digital', label: '📱 Solution digitale (autre)' },
  { value: 'none', label: '❌ Aucune — premier programme' },
]

const PLAN_OPTIONS = [
  { value: 'starter', label: 'Starter — 250 DH/mois', color: '#7c6fff' },
  { value: 'growth', label: 'Growth — 450 DH/mois', color: '#00e5ff' },
  { value: 'pro', label: 'Pro / VIP — 800-1000 DH/mois', color: '#ffd700' },
  { value: 'unknown', label: 'Je ne sais pas encore', color: '#666' },
]

// ─────────────────────────────────────────────────────────────────────
// Slot generation from admin availability
// ─────────────────────────────────────────────────────────────────────

function getAvailableSlots(): BookingSlot[] {
  try {
    const raw = localStorage.getItem('montam_admin_slots')
    if (raw) {
      const slots: BookingSlot[] = JSON.parse(raw)
      // Filter only future slots
      const now = new Date()
      return slots.filter(s => {
        const d = new Date(`${s.date}T${s.time}`)
        return d > now
      })
    }
  } catch {}

  // Fallback: generate default slots for the next 7 days, 9h-17h
  const slots: BookingSlot[] = []
  const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
  const months = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']
  const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']

  for (let d = 1; d <= 10; d++) {
    const date = new Date()
    date.setDate(date.getDate() + d)
    // Skip Sundays and Saturdays for default
    if (date.getDay() === 0 || date.getDay() === 6) continue
    const dateStr = date.toISOString().split('T')[0]
    const dayLabel = `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`

    times.forEach(time => {
      slots.push({
        date: dateStr,
        time,
        label: `${dayLabel} à ${time.replace(':', 'h')}`
      })
    })
  }

  return slots
}

async function saveBooking(formData: FormData) {
  // 1. Try to save to Supabase
  try {
    const { error: shopErr } = await supabase.from('shops').insert([{
      company_name: formData.businessType || 'N/A',
      owner_name: formData.contactName,
      email: formData.contactEmail || 'N/A',
      revenue_range: formData.customersPerDay,
      status: 'pending'
    }])

    const { error: bookErr } = await supabase.from('bookings').insert([{
      prospect_name: formData.contactName,
      shop_name: formData.businessType || 'N/A',
      email: formData.contactEmail || 'N/A',
      booked_date: formData.selectedSlot?.date || 'N/A',
      booked_time: formData.selectedSlot?.time || 'N/A',
      status: 'scheduled'
    }])

    if (shopErr) console.error("Supabase Shop Insert Error:", shopErr)
    if (bookErr) console.error("Supabase Booking Insert Error:", bookErr)
    
  } catch (err) {
    console.error("Supabase connection failed, falling back to local storage:", err)
  }

  // 2. Fallback / Local sync for immediate UI responsiveness without refresh
  const bookings = JSON.parse(localStorage.getItem('montam_bookings') || '[]')
  bookings.push({
    id: Date.now().toString(),
    submittedAt: new Date().toISOString(),
    ...formData,
  })
  localStorage.setItem('montam_bookings', JSON.stringify(bookings))

  if (formData.selectedSlot) {
    const slots = getAvailableSlots().filter(
      s => !(s.date === formData.selectedSlot!.date && s.time === formData.selectedSlot!.time)
    )
    localStorage.setItem('montam_admin_slots', JSON.stringify(slots))
  }
}

// ─────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────

interface PartnerFlowProps {
  open: boolean
  onClose: () => void
}

type Step = 'business' | 'customers' | 'plan' | 'contact' | 'calendar' | 'confirm'

const STEPS: Step[] = ['business', 'customers', 'plan', 'contact', 'calendar', 'confirm']

export default function PartnerFlow({ open, onClose }: PartnerFlowProps) {
  const [step, setStep] = useState<Step>('business')
  const [direction, setDirection] = useState<1 | -1>(1)
  const [formData, setFormData] = useState<FormData>({
    businessType: '',
    customersPerDay: '',
    currentLoyalty: '',
    planInterest: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    selectedSlot: null,
  })
  const [slots, setSlots] = useState<BookingSlot[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('')

  useEffect(() => {
    if (open) {
      setSlots(getAvailableSlots())
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const stepIndex = STEPS.indexOf(step)
  const progress = ((stepIndex + 1) / STEPS.length) * 100

  const goNext = () => {
    const next = STEPS[stepIndex + 1]
    if (next) { setDirection(1); setStep(next) }
  }

  const goPrev = () => {
    const prev = STEPS[stepIndex - 1]
    if (prev) { setDirection(-1); setStep(prev) }
  }

  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    await saveBooking(formData)
    setSubmitting(false)
    setSubmitted(true)
  }

  const canGoNext = () => {
    switch (step) {
      case 'business': return !!formData.businessType
      case 'customers': return !!formData.customersPerDay && !!formData.currentLoyalty
      case 'plan': return !!formData.planInterest
      case 'contact': return !!formData.contactName && !!formData.contactPhone
      case 'calendar': return !!formData.selectedSlot
      default: return true
    }
  }

  // Get unique dates from slots
  const uniqueDates = [...new Set(slots.map(s => s.date))].sort()
  const activeDate = selectedDateFilter || uniqueDates[0] || ''
  const filteredSlots = slots.filter(s => s.date === activeDate)

  const slideVariants = {
    enter: (d: number) => ({ opacity: 0, x: d * 40, filter: 'blur(4px)' }),
    center: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
    exit: (d: number) => ({ opacity: 0, x: d * -40, filter: 'blur(4px)', transition: { duration: 0.25 } }),
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T12:00:00')
    return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0, scale: 0.92, x: "-50%", y: "-45%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 0.92, x: "-50%", y: "-45%" }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
          >
            {!submitted ? (
              <>
                {/* Header */}
                <div className={styles.modalHeader}>
                  <div>
                    <div className={styles.modalTitle}>Devenir Partenaire</div>
                    <div className={styles.modalSubtitle}>Étape {stepIndex + 1} sur {STEPS.length}</div>
                  </div>
                  <button className={styles.closeBtn} onClick={onClose} id="partner-modal-close">
                    <X size={18} />
                  </button>
                </div>

                {/* Progress bar */}
                <div className={styles.progressTrack}>
                  <motion.div
                    className={styles.progressFill}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>

                {/* Step content */}
                <div className={styles.stepWrapper}>
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={step}
                      custom={direction}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className={styles.stepContent}
                    >
                      {/* ── STEP: BUSINESS TYPE ── */}
                      {step === 'business' && (
                        <div className={styles.step}>
                          <div className={styles.stepIcon}><Building2 size={20} /></div>
                          <h3 className={styles.stepTitle}>Quel type de commerce avez-vous ?</h3>
                          <div className={styles.optionGrid}>
                            {BUSINESS_TYPES.map(bt => (
                              <button
                                key={bt.value}
                                id={`business-${bt.value}`}
                                className={`${styles.optionBtn} ${formData.businessType === bt.value ? styles.optionActive : ''}`}
                                onClick={() => setFormData(p => ({ ...p, businessType: bt.value }))}
                              >
                                <span className={styles.optionEmoji}>{bt.icon}</span>
                                <span className={styles.optionLabel}>{bt.label.replace(`${bt.icon} `, '')}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ── STEP: CUSTOMERS ── */}
                      {step === 'customers' && (
                        <div className={styles.step}>
                          <div className={styles.stepIcon}><Users size={20} /></div>
                          <h3 className={styles.stepTitle}>Combien de clients par jour ?</h3>
                          <div className={styles.optionList}>
                            {CUSTOMER_RANGES.map(cr => (
                              <button
                                key={cr.value}
                                id={`customers-${cr.value}`}
                                className={`${styles.optionRow} ${formData.customersPerDay === cr.value ? styles.optionActive : ''}`}
                                onClick={() => setFormData(p => ({ ...p, customersPerDay: cr.value }))}
                              >
                                {cr.label}
                              </button>
                            ))}
                          </div>

                          <h3 className={styles.stepTitle} style={{ marginTop: '1.5rem' }}>
                            Avez-vous déjà un programme de fidélité ?
                          </h3>
                          <div className={styles.optionList}>
                            {LOYALTY_CURRENT.map(lc => (
                              <button
                                key={lc.value}
                                id={`loyalty-${lc.value}`}
                                className={`${styles.optionRow} ${formData.currentLoyalty === lc.value ? styles.optionActive : ''}`}
                                onClick={() => setFormData(p => ({ ...p, currentLoyalty: lc.value }))}
                              >
                                {lc.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ── STEP: PLAN ── */}
                      {step === 'plan' && (
                        <div className={styles.step}>
                          <div className={styles.stepIcon}><Store size={20} /></div>
                          <h3 className={styles.stepTitle}>Quelle offre vous intéresse le plus ?</h3>
                          <div className={styles.optionList}>
                            {PLAN_OPTIONS.map(po => (
                              <button
                                key={po.value}
                                id={`plan-opt-${po.value}`}
                                className={`${styles.optionRow} ${formData.planInterest === po.value ? styles.optionActive : ''}`}
                                onClick={() => setFormData(p => ({ ...p, planInterest: po.value }))}
                                style={formData.planInterest === po.value ? { borderColor: po.color, color: po.color } : {}}
                              >
                                {po.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* ── STEP: CONTACT ── */}
                      {step === 'contact' && (
                        <div className={styles.step}>
                          <div className={styles.stepIcon}>👤</div>
                          <h3 className={styles.stepTitle}>Vos coordonnées</h3>
                          <div className={styles.inputGroup}>
                            <label className={styles.label}>Votre nom</label>
                            <input
                              id="contact-name"
                              type="text"
                              className={styles.input}
                              placeholder="Mohammed El Fassi"
                              value={formData.contactName}
                              onChange={e => setFormData(p => ({ ...p, contactName: e.target.value }))}
                            />
                          </div>
                          <div className={styles.inputGroup}>
                            <label className={styles.label}>Téléphone (WhatsApp de préférence)</label>
                            <input
                              id="contact-phone"
                              type="tel"
                              className={styles.input}
                              placeholder="+212 6XX XXX XXX"
                              value={formData.contactPhone}
                              onChange={e => setFormData(p => ({ ...p, contactPhone: e.target.value }))}
                            />
                          </div>
                          <div className={styles.inputGroup}>
                            <label className={styles.label}>Email (optionnel)</label>
                            <input
                              id="contact-email"
                              type="email"
                              className={styles.input}
                              placeholder="votre@email.com"
                              value={formData.contactEmail}
                              onChange={e => setFormData(p => ({ ...p, contactEmail: e.target.value }))}
                            />
                          </div>
                        </div>
                      )}

                      {/* ── STEP: CALENDAR ── */}
                      {step === 'calendar' && (
                        <div className={styles.step}>
                          <div className={styles.stepIcon}><Calendar size={20} /></div>
                          <h3 className={styles.stepTitle}>Choisissez un créneau de démo</h3>
                          <p className={styles.stepDesc}>
                            Réservez 30 minutes pour une démonstration personnalisée.
                          </p>

                          {/* Date tabs */}
                          <div className={styles.dateTabs}>
                            {uniqueDates.slice(0, 7).map(d => (
                              <button
                                key={d}
                                id={`date-tab-${d}`}
                                className={`${styles.dateTab} ${activeDate === d ? styles.dateTabActive : ''}`}
                                onClick={() => setSelectedDateFilter(d)}
                              >
                                {formatDate(d)}
                              </button>
                            ))}
                          </div>

                          {/* Time slots */}
                          <div className={styles.timeSlots}>
                            {filteredSlots.length === 0 ? (
                              <p className={styles.noSlots}>Aucun créneau disponible ce jour.<br />Choisissez une autre date.</p>
                            ) : filteredSlots.map(slot => (
                              <button
                                key={`${slot.date}-${slot.time}`}
                                id={`slot-${slot.date}-${slot.time}`}
                                className={`${styles.timeSlot} ${
                                  formData.selectedSlot?.date === slot.date && formData.selectedSlot?.time === slot.time
                                    ? styles.timeSlotActive : ''
                                }`}
                                onClick={() => setFormData(p => ({ ...p, selectedSlot: slot }))}
                              >
                                <Clock size={14} />
                                {slot.time}
                              </button>
                            ))}
                          </div>

                          {formData.selectedSlot && (
                            <motion.div
                              className={styles.slotConfirm}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                            >
                              ✅ Créneau sélectionné : <strong>{formData.selectedSlot.label}</strong>
                            </motion.div>
                          )}
                        </div>
                      )}

                      {/* ── STEP: CONFIRM ── */}
                      {step === 'confirm' && (
                        <div className={styles.step}>
                          <div className={styles.stepIcon}>✨</div>
                          <h3 className={styles.stepTitle}>Récapitulatif</h3>
                          <div className={styles.summary}>
                            {[
                              { label: 'Type de commerce', value: BUSINESS_TYPES.find(b => b.value === formData.businessType)?.label || '' },
                              { label: 'Clients / jour', value: CUSTOMER_RANGES.find(c => c.value === formData.customersPerDay)?.label || '' },
                              { label: 'Plan souhaité', value: PLAN_OPTIONS.find(p => p.value === formData.planInterest)?.label || '' },
                              { label: 'Contact', value: `${formData.contactName} — ${formData.contactPhone}` },
                              { label: 'Créneau', value: formData.selectedSlot?.label || '' },
                            ].map(row => (
                              <div key={row.label} className={styles.summaryRow}>
                                <span className={styles.summaryLabel}>{row.label}</span>
                                <span className={styles.summaryValue}>{row.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Navigation */}
                <div className={styles.nav}>
                  {stepIndex > 0 && (
                    <button className={styles.btnBack} onClick={goPrev} id="partner-back-btn">
                      <ChevronLeft size={18} /> Retour
                    </button>
                  )}
                  <div style={{ flex: 1 }} />
                  {step !== 'confirm' ? (
                    <button
                      className={styles.btnNext}
                      onClick={goNext}
                      disabled={!canGoNext()}
                      id="partner-next-btn"
                    >
                      Suivant <ChevronRight size={18} />
                    </button>
                  ) : (
                    <button
                      className={styles.btnSubmit}
                      onClick={handleSubmit}
                      disabled={submitting}
                      id="partner-submit-btn"
                    >
                      {submitting ? <Loader2 size={18} className="spin" /> : 'Confirmer ma demande ✓'}
                    </button>
                  )}
                </div>
              </>
            ) : (
              /* Success screen */
              <motion.div
                className={styles.successScreen}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className={styles.successIcon}><CheckCircle size={56} /></div>
                <h3 className={styles.successTitle}>Demande envoyée !</h3>
                <p className={styles.successMsg}>
                  Merci <strong>{formData.contactName}</strong> ! Votre créneau est réservé pour :{' '}
                  <strong>{formData.selectedSlot?.label}</strong>.
                  <br /><br />
                  Nous vous contacterons sur <strong>{formData.contactPhone}</strong> avant le rendez-vous.
                </p>
                <button className={styles.btnClose} onClick={onClose} id="partner-close-success">
                  Parfait, merci !
                </button>
              </motion.div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
