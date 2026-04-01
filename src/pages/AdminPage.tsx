import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Users, Trash2, Plus, Clock, BarChart2, CheckCircle, XCircle, Eye, Store, Activity, Power, PowerOff } from 'lucide-react'
import styles from './AdminPage.module.css'
import { supabase } from '../lib/supabase'

// ─────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────

interface Shop {
  id: string
  name: string
  owner: string
  plan: string
  isActive: boolean
  createdAt: string
  totalScans: number
  activeCustomers: number
  // Multi-tenant additions
  slug?: string
  primaryColor?: string
  logoText?: string
  welcomeMsg?: string
  ownerEmail?: string
}

interface Booking {
  id: string
  submittedAt: string
  businessType: string
  customersPerDay: string
  currentLoyalty: string
  planInterest: string
  contactName: string
  contactPhone: string
  contactEmail: string
  selectedSlot: { date: string; time: string; label: string } | null
  status?: 'pending' | 'confirmed' | 'cancelled'
}

interface Slot {
  date: string
  time: string
  label: string
}

const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']
const DEFAULT_TIMES = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00']

const PLAN_LABELS: Record<string, string> = {
  starter: '🟣 Starter — 250 DH',
  growth:  '🔵 Growth — 450 DH',
  pro:     '🟡 Pro / VIP — 800-1000 DH',
  unknown: '⚪ Non défini',
}

const BIZ_LABELS: Record<string, string> = {
  restaurant: '🍽️ Restaurant/Café',
  spa:        '💆 Spa/Salon',
  boutique:   '👗 Boutique',
  epicerie:   '🛒 Épicerie',
  pharmacie:  '💊 Pharmacie',
  franchise:  '🏢 Franchise',
  autre:      '🔹 Autre',
}

// ─────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function getNextWorkingDays(days: number): string[] {
  const result: string[] = []
  let d = new Date()
  while (result.length < days) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0) { // skip Sundays
      result.push(d.toISOString().split('T')[0])
    }
  }
  return result
}

// ─────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────

type Tab = 'dashboard' | 'bookings' | 'availability' | 'shops'

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [slots, setSlots] = useState<Slot[]>([])
  const [shops, setShops] = useState<Shop[]>([])
  const [newSlotDate, setNewSlotDate] = useState('')
  const [newSlotTime, setNewSlotTime] = useState('09:00')
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null)
  
  const [newShopName, setNewShopName] = useState('')
  const [newShopOwner, setNewShopOwner] = useState('')
  const [newShopPlan, setNewShopPlan] = useState('starter')
  
  // Customization fields
  const [activeShopTab, setActiveShopTab] = useState<'overview' | 'styling'>('overview')
  const [editSlug, setEditSlug] = useState('')
  const [editColor, setEditColor] = useState('#7c6fff')
  const [editLogo, setEditLogo] = useState('')
  const [editWelcome, setEditWelcome] = useState('')
  const [editEmail, setEditEmail] = useState('')

  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState(false)

  // Simple client-side PIN auth
  const ADMIN_PIN = 'montam2026'

  const handleAuth = () => {
    if (password === ADMIN_PIN) {
      setAuthenticated(true)
      setAuthError(false)
      localStorage.setItem('montam_admin_auth', '1')
    } else {
      setAuthError(true)
    }
  }

  useEffect(() => {
    if (localStorage.getItem('montam_admin_auth') === '1') setAuthenticated(true)
  }, [])

  useEffect(() => {
    if (!authenticated) return

    const loadData = async () => {
      let localBookings = []
      let localShops = []

      // 1. Load Local Fallbacks First
      const rawBookings = localStorage.getItem('montam_bookings')
      if (rawBookings) localBookings = JSON.parse(rawBookings)

      const rawShops = localStorage.getItem('montam_admin_shops')
      if (rawShops) {
        localShops = JSON.parse(rawShops)
      } else {
        localShops = [
          { id: '1', name: 'Café de Paris', owner: 'Amine', plan: 'pro', isActive: true, createdAt: new Date().toISOString(), totalScans: 1240, activeCustomers: 300 }
        ]
        localStorage.setItem('montam_admin_shops', JSON.stringify(localShops))
      }

      setBookings(localBookings)
      setShops(localShops)

      // 2. Fetch Live from Supabase
      try {
        const { data: dbShops, error: shopErr } = await supabase.from('shops').select('*')
        const { data: dbBookings, error: bookErr } = await supabase.from('bookings').select('*')

        if (dbShops && dbShops.length > 0) {
          const mappedShops: Shop[] = dbShops.map(s => ({
            id: s.id,
            name: s.company_name,
            owner: s.owner_name,
            plan: s.revenue_range || 'starter',
            isActive: s.status === 'active',
            createdAt: s.created_at,
            totalScans: 0,
            activeCustomers: 0,
            slug: s.slug || s.company_name.toLowerCase().replace(/\s+/g, '-'),
            primaryColor: s.primary_color || '#7c6fff',
            logoText: s.logo_text || s.company_name,
            welcomeMsg: s.welcome_message || `Bienvenue chez ${s.company_name}`,
            ownerEmail: s.email || ''
          }))
          setShops(prev => [...prev.filter(p => !p.id.includes('-')), ...mappedShops])
        }

        if (dbBookings && dbBookings.length > 0) {
          const mappedBookings: Booking[] = dbBookings.map(b => ({
            id: b.id,
            submittedAt: b.created_at,
            businessType: b.shop_name,
            customersPerDay: '',
            currentLoyalty: '',
            planInterest: 'unknown',
            contactName: b.prospect_name,
            contactPhone: b.email,
            contactEmail: b.email,
            selectedSlot: { date: b.booked_date, time: b.booked_time, label: `${b.booked_date} at ${b.booked_time}` },
            status: b.status as 'pending' | 'confirmed' | 'cancelled'
          }))
          setBookings(prev => [...prev, ...mappedBookings])
        }

      } catch (err) {
        console.warn("Could not load from Supabase. Ensure VITE_SUPABASE_URL is set in .env", err)
      }
    }
    loadData()

    const rawSlots = localStorage.getItem('montam_admin_slots')
    if (rawSlots) {
      setSlots(JSON.parse(rawSlots))
    } else {
      // Init with default slots for the next 5 working days
      const defaultSlots: Slot[] = []
      getNextWorkingDays(5).forEach(date => {
        const d = new Date(date + 'T12:00:00')
        const dayLabel = `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`
        DEFAULT_TIMES.forEach(time => {
          defaultSlots.push({ date, time, label: `${dayLabel} à ${time.replace(':', 'h')}` })
        })
      })
      setSlots(defaultSlots)
      localStorage.setItem('montam_admin_slots', JSON.stringify(defaultSlots))
    }
  }, [authenticated])

  const saveSlots = (updated: Slot[]) => {
    setSlots(updated)
    localStorage.setItem('montam_admin_slots', JSON.stringify(updated))
  }

  const addSlot = () => {
    if (!newSlotDate || !newSlotTime) return
    const d = new Date(newSlotDate + 'T12:00:00')
    const dayLabel = `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`
    const slot: Slot = {
      date: newSlotDate,
      time: newSlotTime,
      label: `${dayLabel} à ${newSlotTime.replace(':', 'h')}`
    }
    const already = slots.some(s => s.date === slot.date && s.time === slot.time)
    if (!already) saveSlots([...slots, slot].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)))
  }

  const removeSlot = (date: string, time: string) => {
    saveSlots(slots.filter(s => !(s.date === date && s.time === time)))
  }

  const updateBookingStatus = (id: string, status: Booking['status']) => {
    const updated = bookings.map(b => b.id === id ? { ...b, status } : b)
    setBookings(updated)
    localStorage.setItem('montam_bookings', JSON.stringify(updated))
  }

  const deleteBooking = (id: string) => {
    const updated = bookings.filter(b => b.id !== id)
    setBookings(updated)
    localStorage.setItem('montam_bookings', JSON.stringify(updated))
    if (selectedBooking?.id === id) setSelectedBooking(null)
  }

  const addShop = async () => {
    if (!newShopName || !newShopOwner) return
    const id = Math.random().toString(36).substr(2, 9)
    const baseSlug = newShopName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const shop: Shop = {
      id,
      name: newShopName,
      owner: newShopOwner,
      plan: newShopPlan,
      isActive: true,
      createdAt: new Date().toISOString(),
      totalScans: 0,
      activeCustomers: 0,
      slug: baseSlug,
      primaryColor: '#7c6fff',
      logoText: newShopName,
      welcomeMsg: `Bienvenue sur le programme de fidélité ${newShopName}`,
      ownerEmail: `${baseSlug}@example.com`
    }
    
    // Attempt Supabase insert
    try {
      await supabase.from('shops').insert([{
        id,
        company_name: shop.name,
        owner_name: shop.owner,
        email: shop.ownerEmail,
        revenue_range: shop.plan,
        status: 'active',
        slug: shop.slug,
        primary_color: shop.primaryColor,
        welcome_message: shop.welcomeMsg,
        logo_text: shop.logoText
      }])
    } catch {}

    const updated = [...shops, shop]
    setShops(updated)
    localStorage.setItem('montam_admin_shops', JSON.stringify(updated))
    setNewShopName(''); setNewShopOwner(''); setNewShopPlan('starter')
  }

  const saveShopStyling = async () => {
    if (!selectedShop) return
    const updated = shops.map(s => {
      if (s.id === selectedShop.id) {
        return {
          ...s,
          slug: editSlug,
          primaryColor: editColor,
          logoText: editLogo,
          welcomeMsg: editWelcome,
          ownerEmail: editEmail
        }
      }
      return s
    })
    setShops(updated)
    localStorage.setItem('montam_admin_shops', JSON.stringify(updated))
    
    try {
      await supabase.from('shops').update({
        slug: editSlug,
        primary_color: editColor,
        logo_text: editLogo,
        welcome_message: editWelcome,
        email: editEmail
      }).eq('id', selectedShop.id)
    } catch {}

    setSelectedShop(updated.find(s => s.id === selectedShop.id) || null)
    alert("Configurations sauvegardées !")
  }

  const toggleShopActive = (id: string, current: boolean) => {
    const updated = shops.map(s => s.id === id ? { ...s, isActive: !current } : s)
    setShops(updated)
    localStorage.setItem('montam_admin_shops', JSON.stringify(updated))
    if (selectedShop?.id === id) setSelectedShop(updated.find(s => s.id === id) || null)
  }

  const deleteShop = (id: string) => {
    const updated = shops.filter(s => s.id !== id)
    setShops(updated)
    localStorage.setItem('montam_admin_shops', JSON.stringify(updated))
    if (selectedShop?.id === id) setSelectedShop(null)
  }

  // Stats
  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => !b.status || b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    planBreakdown: {
      starter: bookings.filter(b => b.planInterest === 'starter').length,
      growth: bookings.filter(b => b.planInterest === 'growth').length,
      pro: bookings.filter(b => b.planInterest === 'pro').length,
    }
  }

  // ── Auth gate ─────────────────────────────────────────────────────────
  if (!authenticated) {
    return (
      <div className={styles.authGate}>
        <motion.div
          className={styles.authCard}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <div className={styles.authLogo}>M</div>
          <h1 className={styles.authTitle}>Espace Admin</h1>
          <p className={styles.authSub}>Montam — Accès réservé</p>
          <input
            id="admin-pin"
            type="password"
            className={styles.authInput}
            placeholder="Code d'accès"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAuth()}
          />
          {authError && <p className={styles.authError}>Code incorrect. Réessayez.</p>}
          <button id="admin-login-btn" className={styles.authBtn} onClick={handleAuth}>
            Accéder →
          </button>
        </motion.div>
      </div>
    )
  }

  // ── Admin UI ───────────────────────────────────────────────────────────
  return (
    <div className={styles.root}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>
          <div className={styles.logoMark}>M</div>
          <div>
            <div className={styles.logoTitle}>Montam Admin</div>
            <div className={styles.logoSub}>Panel de gestion</div>
          </div>
        </div>

        <nav className={styles.sidebarNav}>
          {[
            { id: 'dashboard', icon: <BarChart2 size={18} />, label: 'Tableau de bord' },
            { id: 'bookings', icon: <Users size={18} />, label: 'Demandes', badge: stats.pending },
            { id: 'shops', icon: <Store size={18} />, label: 'Boutiques' },
            { id: 'availability', icon: <Calendar size={18} />, label: 'Disponibilités' },
          ].map(item => (
            <button
              key={item.id}
              id={`admin-tab-${item.id}`}
              className={`${styles.navItem} ${tab === item.id ? styles.navItemActive : ''}`}
              onClick={() => setTab(item.id as Tab)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge ? <span className={styles.navBadge}>{item.badge}</span> : null}
            </button>
          ))}
        </nav>

        <button
          className={styles.signOutBtn}
          onClick={() => { localStorage.removeItem('montam_admin_auth'); setAuthenticated(false) }}
          id="admin-signout-btn"
        >
          Déconnexion
        </button>
      </aside>

      {/* Main */}
      <main className={styles.main}>
        {/* ── DASHBOARD ── */}
        {tab === 'dashboard' && (
          <div className={styles.tabContent}>
            <h2 className={styles.tabTitle}>Tableau de bord</h2>

            <div className={styles.statsGrid}>
              {[
                { label: 'Total demandes', value: stats.total, color: '#7c6fff' },
                { label: 'En attente', value: stats.pending, color: '#ffd700' },
                { label: 'Confirmées', value: stats.confirmed, color: '#22c55e' },
                { label: 'Créneaux disponibles', value: slots.length, color: '#00e5ff' },
              ].map(s => (
                <div key={s.label} className={styles.statCard}>
                  <div className={styles.statValue} style={{ color: s.color }}>{s.value}</div>
                  <div className={styles.statLabel}>{s.label}</div>
                </div>
              ))}
            </div>

            <div className={styles.planBreakdown}>
              <h3 className={styles.sectionTitle}>Intérêt par plan</h3>
              {[
                { label: '🟣 Starter', value: stats.planBreakdown.starter, max: Math.max(1, stats.total) },
                { label: '🔵 Growth', value: stats.planBreakdown.growth, max: Math.max(1, stats.total) },
                { label: '🟡 Pro / VIP', value: stats.planBreakdown.pro, max: Math.max(1, stats.total) },
              ].map(p => (
                <div key={p.label} className={styles.planBar}>
                  <div className={styles.planBarLabel}>{p.label}</div>
                  <div className={styles.planBarTrack}>
                    <motion.div
                      className={styles.planBarFill}
                      initial={{ width: 0 }}
                      animate={{ width: stats.total === 0 ? '0%' : `${(p.value / p.max) * 100}%` }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                  <div className={styles.planBarValue}>{p.value}</div>
                </div>
              ))}
            </div>

            {/* Recent bookings */}
            <div className={styles.recentSection}>
              <h3 className={styles.sectionTitle}>Demandes récentes</h3>
              {bookings.length === 0 ? (
                <p className={styles.emptyText}>Aucune demande reçue pour le moment.</p>
              ) : (
                <div className={styles.bookingList}>
                  {[...bookings].reverse().slice(0, 5).map(b => (
                    <div key={b.id} className={styles.bookingRow}>
                      <div className={styles.bookingAvatar}>{(b.contactName || 'A')[0].toUpperCase()}</div>
                      <div className={styles.bookingInfo}>
                        <div className={styles.bookingName}>{b.contactName}</div>
                        <div className={styles.bookingMeta}>{BIZ_LABELS[b.businessType] || b.businessType} · {PLAN_LABELS[b.planInterest]}</div>
                      </div>
                      <div className={styles.bookingSlot}>
                        <Clock size={12} /> {b.selectedSlot?.label || 'Aucun créneau'}
                      </div>
                      <span className={`${styles.statusBadge} ${styles[`status_${b.status || 'pending'}`]}`}>
                        {b.status || 'En attente'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── BOOKINGS LIST ── */}
        {tab === 'bookings' && (
          <div className={styles.tabContent}>
            <h2 className={styles.tabTitle}>Demandes partenaires ({bookings.length})</h2>

            <div className={styles.bookingsLayout}>
              <div className={styles.bookingsList}>
                {bookings.length === 0 ? (
                  <p className={styles.emptyText}>Aucune demande pour le moment.</p>
                ) : [...bookings].reverse().map(b => (
                  <button
                    key={b.id}
                    id={`booking-item-${b.id}`}
                    className={`${styles.bookingCard} ${selectedBooking?.id === b.id ? styles.bookingCardActive : ''}`}
                    onClick={() => setSelectedBooking(b)}
                  >
                    <div className={styles.bookingCardTop}>
                      <div className={styles.bookingAvatar}>{(b.contactName || 'A')[0].toUpperCase()}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className={styles.bookingName}>{b.contactName}</div>
                        <div className={styles.bookingMeta}>{b.contactPhone}</div>
                      </div>
                      <span className={`${styles.statusBadge} ${styles[`status_${b.status || 'pending'}`]}`}>
                        {b.status === 'confirmed' ? '✓' : b.status === 'cancelled' ? '✗' : '⏳'}
                      </span>
                    </div>
                    <div className={styles.bookingCardMeta}>
                      {BIZ_LABELS[b.businessType] || b.businessType} · {PLAN_LABELS[b.planInterest]}
                    </div>
                  </button>
                ))}
              </div>

              {/* Detail panel */}
              {selectedBooking && (
                <motion.div
                  className={styles.bookingDetail}
                  key={selectedBooking.id}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className={styles.detailHeader}>
                    <div>
                      <h3 className={styles.detailName}>{selectedBooking.contactName}</h3>
                      <p className={styles.detailPhone}>{selectedBooking.contactPhone}</p>
                      {selectedBooking.contactEmail && (
                        <p className={styles.detailEmail}>{selectedBooking.contactEmail}</p>
                      )}
                    </div>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => deleteBooking(selectedBooking.id)}
                      id={`delete-booking-${selectedBooking.id}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className={styles.detailRows}>
                    {[
                      { label: 'Type de commerce', v: BIZ_LABELS[selectedBooking.businessType] || selectedBooking.businessType },
                      { label: 'Clients / jour', v: selectedBooking.customersPerDay },
                      { label: 'Fidélité actuelle', v: selectedBooking.currentLoyalty },
                      { label: 'Plan souhaité', v: PLAN_LABELS[selectedBooking.planInterest] },
                      { label: 'Créneau réservé', v: selectedBooking.selectedSlot?.label || 'Aucun' },
                      { label: 'Soumis le', v: new Date(selectedBooking.submittedAt).toLocaleString('fr-FR') },
                    ].map(row => (
                      <div key={row.label} className={styles.detailRow}>
                        <span className={styles.detailLabel}>{row.label}</span>
                        <span className={styles.detailValue}>{row.v}</span>
                      </div>
                    ))}
                  </div>

                  <div className={styles.detailActions}>
                    <button
                      id={`confirm-booking-${selectedBooking.id}`}
                      className={styles.actionBtnConfirm}
                      onClick={() => updateBookingStatus(selectedBooking.id, 'confirmed')}
                    >
                      <CheckCircle size={16} /> Confirmer
                    </button>
                    <button
                      id={`cancel-booking-${selectedBooking.id}`}
                      className={styles.actionBtnCancel}
                      onClick={() => updateBookingStatus(selectedBooking.id, 'cancelled')}
                    >
                      <XCircle size={16} /> Annuler
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* ── AVAILABILITY ── */}
        {tab === 'availability' && (
          <div className={styles.tabContent}>
            <h2 className={styles.tabTitle}>Gérer mes disponibilités</h2>

            <div className={styles.availabilityLayout}>
              {/* Add slot */}
              <div className={styles.addSlotCard}>
                <h3 className={styles.sectionTitle}>Ajouter un créneau</h3>
                <div className={styles.addSlotForm}>
                  <div>
                    <label className={styles.label}>Date</label>
                    <input
                      id="slot-date-input"
                      type="date"
                      className={styles.slotInput}
                      value={newSlotDate}
                      onChange={e => setNewSlotDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className={styles.label}>Heure</label>
                    <select
                      id="slot-time-select"
                      className={styles.slotInput}
                      value={newSlotTime}
                      onChange={e => setNewSlotTime(e.target.value)}
                    >
                      {['08:00','09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <button id="add-slot-btn" className={styles.addSlotBtn} onClick={addSlot}>
                    <Plus size={16} /> Ajouter
                  </button>
                </div>

                {/* Quick add buttons */}
                <div className={styles.quickAdd}>
                  <p className={styles.quickAddLabel}>Ajout rapide — 5 prochains jours ouvrés</p>
                  <div className={styles.quickAddGrid}>
                    {DEFAULT_TIMES.map(time => (
                      <button
                        key={time}
                        id={`quick-add-${time}`}
                        className={styles.quickAddBtn}
                        onClick={() => {
                          getNextWorkingDays(5).forEach(date => {
                            const d = new Date(date + 'T12:00:00')
                            const label = `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} à ${time.replace(':', 'h')}`
                            const already = slots.some(s => s.date === date && s.time === time)
                            if (!already) {
                              setSlots(prev => {
                                const updated = [...prev, { date, time, label }].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
                                localStorage.setItem('montam_admin_slots', JSON.stringify(updated))
                                return updated
                              })
                            }
                          })
                        }}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Slots list grouped by date */}
              <div className={styles.slotsList}>
                <h3 className={styles.sectionTitle}>{slots.length} créneau(x) disponible(s)</h3>
                {slots.length === 0 ? (
                  <p className={styles.emptyText}>Aucun créneau configuré. Ajoutez-en ci-contre.</p>
                ) : Object.entries(
                  slots.reduce<Record<string, Slot[]>>((acc, s) => {
                    if (!acc[s.date]) acc[s.date] = []
                    acc[s.date].push(s)
                    return acc
                  }, {})
                ).sort(([a], [b]) => a.localeCompare(b)).map(([date, daySlots]) => (
                  <div key={date} className={styles.slotsGroup}>
                    <div className={styles.slotsGroupDate}>{formatDate(date)}</div>
                    <div className={styles.slotsGroupSlots}>
                      {daySlots.map(s => (
                        <div key={s.time} className={styles.slotItem}>
                          <Clock size={12} />
                          <span>{s.time}</span>
                          <button
                            id={`remove-slot-${s.date}-${s.time}`}
                            className={styles.removeSlotBtn}
                            onClick={() => removeSlot(s.date, s.time)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* ── SHOPS (BOUTIQUES) ── */}
        {tab === 'shops' && (
          <div className={styles.tabContent}>
            <h2 className={styles.tabTitle}>Gestion des Boutiques ({shops.length})</h2>

            <div className={styles.availabilityLayout}>
              {/* Add Shop section */}
              <div className={styles.addSlotCard}>
                <h3 className={styles.sectionTitle}>Ajouter une Boutique</h3>
                <div className={styles.addSlotForm}>
                  <div>
                    <label className={styles.label}>Nom de la Boutique</label>
                    <input
                      type="text"
                      className={styles.slotInput}
                      value={newShopName}
                      onChange={e => setNewShopName(e.target.value)}
                      placeholder="Ex: Café de Paris"
                    />
                  </div>
                  <div>
                    <label className={styles.label}>Propriétaire</label>
                    <input
                      type="text"
                      className={styles.slotInput}
                      value={newShopOwner}
                      onChange={e => setNewShopOwner(e.target.value)}
                      placeholder="Nom du gérant"
                    />
                  </div>
                  <div>
                    <label className={styles.label}>Plan Actuel</label>
                    <select
                      className={styles.slotInput}
                      value={newShopPlan}
                      onChange={e => setNewShopPlan(e.target.value)}
                    >
                      <option value="starter">Starter</option>
                      <option value="growth">Growth</option>
                      <option value="pro">Pro / VIP</option>
                    </select>
                  </div>
                  <button className={styles.addSlotBtn} onClick={addShop}>
                    <Plus size={16} /> Créer Profil
                  </button>
                </div>
              </div>

              {/* Detail panel next to it */}
              <div className={styles.slotsList}>
                <h3 className={styles.sectionTitle}>Annuaire des Boutiques</h3>
                {shops.length === 0 ? (
                  <p className={styles.emptyText}>Aucune boutique enregistrée.</p>
                ) : (
                  <div className={styles.bookingList}>
                    {shops.map(shop => (
                      <button
                        key={shop.id}
                        className={`${styles.bookingCard} ${selectedShop?.id === shop.id ? styles.bookingCardActive : ''}`}
                        onClick={() => {
                          setSelectedShop(shop)
                          setEditSlug(shop.slug || '')
                          setEditColor(shop.primaryColor || '#7c6fff')
                          setEditLogo(shop.logoText || shop.name)
                          setEditWelcome(shop.welcomeMsg || '')
                          setEditEmail(shop.ownerEmail || '')
                          setActiveShopTab('overview')
                        }}
                        style={{ textAlign: 'left', marginBottom: '8px', cursor: 'pointer', display: 'flex' }}
                      >
                        <div className={styles.bookingCardTop} style={{ width: '100%' }}>
                          <div className={styles.bookingAvatar}>{(shop.name || 'B')[0].toUpperCase()}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className={styles.bookingName}>{shop.name}</div>
                            <div className={styles.bookingMeta}>Géré par {shop.owner}</div>
                          </div>
                          <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: shop.isActive ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: shop.isActive ? '#22c55e' : '#ef4444' }}>
                            {shop.isActive ? 'Actif' : 'Bloqué'}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Selected Shop Detail Full Panel */}
            {selectedShop && (
              <motion.div
                className={styles.bookingDetail}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginTop: '24px' }}
              >
                <div className={styles.detailHeader}>
                  <div>
                    <h3 className={styles.detailName}>{selectedShop.name}</h3>
                    <p className={styles.detailPhone}>Créé le {new Date(selectedShop.createdAt).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className={selectedShop.isActive ? styles.actionBtnCancel : styles.actionBtnConfirm}
                      onClick={() => toggleShopActive(selectedShop.id, selectedShop.isActive)}
                    >
                      {selectedShop.isActive ? <PowerOff size={16} /> : <Power size={16} />}
                      {selectedShop.isActive ? 'Désactiver' : 'Réactiver'}
                    </button>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => deleteShop(selectedShop.id)}
                    >
                      <Trash2 size={16} /> Supprimer
                    </button>
                  </div>
                </div>

                {/* Shop Layout Tabs */}
                <div className={styles.dateTabs} style={{ marginTop: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <button 
                    className={`${styles.dateTab} ${activeShopTab === 'overview' ? styles.dateTabActive : ''}`}
                    onClick={() => setActiveShopTab('overview')}
                  >
                    Vue d'ensemble
                  </button>
                  <button 
                    className={`${styles.dateTab} ${activeShopTab === 'styling' ? styles.dateTabActive : ''}`}
                    onClick={() => setActiveShopTab('styling')}
                  >
                    Configuration Page Client & Login
                  </button>
                </div>

                {activeShopTab === 'overview' ? (
                  <div className={styles.statsGrid} style={{ marginTop: '24px' }}>
                    <div className={styles.statCard}>
                      <div className={styles.statValue} style={{ color: '#00e5ff' }}>{selectedShop.totalScans}</div>
                      <div className={styles.statLabel}>Scans de cartes totaux</div>
                    </div>
                    <div className={styles.statCard}>
                      <div className={styles.statValue} style={{ color: '#22c55e' }}>{selectedShop.activeCustomers}</div>
                      <div className={styles.statLabel}>Clients actifs (30j)</div>
                    </div>
                    <div className={styles.statCard}>
                      <div className={styles.statValue} style={{ color: '#ffd700' }}>{PLAN_LABELS[selectedShop.plan]?.split(' —')[0] || selectedShop.plan}</div>
                      <div className={styles.statLabel}>Abonnement actuel</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginTop: '24px', background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '12px' }}>
                     <h3 className={styles.sectionTitle} style={{ marginBottom: '16px' }}>Paramètres Multi-Tenants</h3>
                     
                     <div className={styles.inputGroup} style={{ marginBottom: '16px' }}>
                        <label className={styles.label}>Lien URL de la Boutique (ex: montam.io/cafe-de-paris)</label>
                        <input className={styles.slotInput} value={editSlug} onChange={e => setEditSlug(e.target.value)} />
                     </div>
                     
                     <div className={styles.inputGroup} style={{ marginBottom: '16px' }}>
                        <label className={styles.label}>Email Administrateur (Pour se connecter au Mini-Admin)</label>
                        <input className={styles.slotInput} value={editEmail} onChange={e => setEditEmail(e.target.value)} type="email" />
                     </div>

                     <div className={styles.inputGroup} style={{ marginBottom: '16px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                          <label className={styles.label}>Couleur de la Marque (HEX)</label>
                          <input className={styles.slotInput} value={editColor} onChange={e => setEditColor(e.target.value)} />
                        </div>
                        <div>
                          <input type="color" value={editColor} onChange={e => setEditColor(e.target.value)} style={{ width: '48px', height: '48px', padding: '0', border: 'none', borderRadius: '8px', cursor: 'pointer' }} />
                        </div>
                     </div>

                     <div className={styles.inputGroup} style={{ marginBottom: '16px' }}>
                        <label className={styles.label}>Texte du Logo (ou URL de l'image)</label>
                        <input className={styles.slotInput} value={editLogo} onChange={e => setEditLogo(e.target.value)} />
                     </div>

                     <div className={styles.inputGroup} style={{ marginBottom: '24px' }}>
                        <label className={styles.label}>Message d'accueil Client</label>
                        <textarea className={styles.slotInput} value={editWelcome} onChange={e => setEditWelcome(e.target.value)} rows={3} />
                     </div>

                     <button className={styles.addSlotBtn} style={{ background: '#7c6fff', width: '100%', justifyContent: 'center' }} onClick={saveShopStyling}>
                       Enregistrer les configurations
                     </button>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
