import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Users, BarChart2, LogOut, Loader2, Award } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function ShopAdminPage() {
  const { shopSlug } = useParams<{ shopSlug: string }>()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [shop, setShop] = useState<any>(null)
  
  // Auth state
  const [session, setSession] = useState<any>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  // Analytics State
  const [customers, setCustomers] = useState<any[]>([])

  useEffect(() => {
    // 1. Check if Shop Exists
    const init = async () => {
      if (!shopSlug) return
      setLoading(true)
      try {
        const { data } = await supabase.from('shops').select('*').eq('slug', shopSlug).single()
        if (data) {
          setShop(data)
          // 2. Check current session
          const { data: { session } } = await supabase.auth.getSession()
          if (session) {
            verifyAccess(session.user.email, data)
          } else {
             // Let user login
             setLoading(false)
          }
        } else {
          setShop(null) // Not found
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [shopSlug])

  const verifyAccess = async (userEmail: string | undefined, shopData: any) => {
    // Basic verification: user email must match shop owner email
    if (userEmail?.toLowerCase() === shopData.email?.toLowerCase()) {
      setSession(true)
      fetchAnalytics(shopData.id)
    } else {
      setAuthError("Vous n'avez pas accès à ce tableau de bord.")
      await supabase.auth.signOut()
      setSession(null)
    }
    setLoading(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError('')
    setAuthLoading(true)
    
    // DEMO FALLBACK (Bypass Auth for testing purposes if email is test@example.com)
    if (email === 'test@example.com' && password === '1234') {
        verifyAccess('test@example.com', { ...shop, email: 'test@example.com' })
        setAuthLoading(false)
        return
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      verifyAccess(data.user?.email, shop)
    } catch (err: any) {
      setAuthError(err.message || 'Identifiants invalides')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setCustomers([])
  }

  const fetchAnalytics = async (shopId: string) => {
    try {
      const { data } = await supabase.from('customers').select('*').eq('shop_id', shopId).order('created_at', { ascending: false })
      if (data) setCustomers(data)
    } catch (err) {
      console.error("Failed to load analytics", err)
    }
  }

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader2 className="spin" /></div>
  
  if (!shop) return (
    <div style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}>
      <h2>Boutique introuvable</h2>
      <p>Aucun dashboard partenaire n'existe à cette adresse.</p>
    </div>
  )

  // -- AUTHENTICATION GATE --
  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: '#0a0a0a' }}>
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          style={{ width: '100%', maxWidth: '380px', background: '#111', padding: '2rem', borderRadius: '16px', border: '1px solid #333' }}
        >
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
             {shop.logo_text && <h2 style={{ fontSize: '1.5rem', color: shop.primary_color || '#fff', marginBottom: '0.5rem' }}>{shop.logo_text}</h2>}
             <p style={{ color: '#888', fontSize: '0.9rem' }}>Espace Partenaire</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#888' }}>Email</label>
              <input 
                type="email" required 
                value={email} onChange={e => setEmail(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: '#000', border: '1px solid #333', color: '#fff' }} 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#888' }}>Mot de passe</label>
              <input 
                type="password" required 
                value={password} onChange={e => setPassword(e.target.value)}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: '#000', border: '1px solid #333', color: '#fff' }} 
              />
            </div>
            
            {authError && <div style={{ color: '#ef4444', fontSize: '0.85rem', textAlign: 'center', background: 'rgba(239,68,68,0.1)', padding: '0.5rem', borderRadius: '8px' }}>{authError}</div>}
            
            <button 
              type="submit" 
              disabled={authLoading}
              style={{ padding: '0.75rem', borderRadius: '8px', background: shop.primary_color || '#fff', color: '#000', fontWeight: 'bold', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'center', marginTop: '1rem' }}
            >
              {authLoading ? <Loader2 size={18} className="spin" /> : 'Se connecter'}
            </button>
          </form>
          <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.75rem', color: '#555' }}>
            Test Login: test@example.com / 1234
          </div>
        </motion.div>
      </div>
    )
  }

  // -- MAIN DASHBOARD --
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0a', color: '#fff' }}>
      
      {/* Sidebar */}
      <div style={{ width: '250px', borderRight: '1px solid #222', padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '3rem' }}>
           <h1 style={{ fontSize: '1.25rem', color: shop.primary_color || '#fff' }}>{shop.logo_text || shop.company_name}</h1>
           <p style={{ fontSize: '0.75rem', color: '#666', marginTop: '4px' }}>Montam Partenaire</p>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <button style={{ padding: '0.75rem 1rem', background: '#1a1a1a', border: `1px solid ${shop.primary_color}30`, borderRadius: '8px', color: shop.primary_color || '#fff', display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', cursor: 'pointer' }}>
             <BarChart2 size={18} /> Vue Globale
          </button>
          <button style={{ padding: '0.75rem 1rem', background: 'transparent', border: '1px solid transparent', borderRadius: '8px', color: '#888', display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', cursor: 'not-allowed' }}>
             <Users size={18} /> Clients
          </button>
        </nav>

        <button onClick={handleLogout} style={{ padding: '0.75rem 1rem', background: 'transparent', border: 'none', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.75rem', textAlign: 'left', cursor: 'pointer' }}>
          <LogOut size={16} /> Déconnexion
        </button>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: '2rem 3rem' }}>
         <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 600 }}>Tableau de bord</h2>
            <div style={{ fontSize: '0.85rem', color: '#888' }}>
              Statut: <span style={{ color: '#22c55e' }}>Actif</span>
            </div>
         </header>

         {/* KPIs */}
         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
            <div style={{ background: '#111', padding: '1.5rem', borderRadius: '16px', border: '1px solid #222' }}>
               <div style={{ color: '#888', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Users size={16}/> Cartes Actives</div>
               <div style={{ fontSize: '2.5rem', fontWeight: 700, color: shop.primary_color || '#fff' }}>{customers.length}</div>
            </div>
            <div style={{ background: '#111', padding: '1.5rem', borderRadius: '16px', border: '1px solid #222' }}>
               <div style={{ color: '#888', fontSize: '0.85rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Award size={16}/> Points Distribués</div>
               <div style={{ fontSize: '2.5rem', fontWeight: 700, color: '#ffd700' }}>{customers.reduce((acc, c) => acc + (c.points || 0), 0)}</div>
            </div>
         </div>

         {/* Recent Customers List */}
         <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: 500 }}>Derniers Membres</h3>
            <div style={{ background: '#111', borderRadius: '16px', border: '1px solid #222', overflow: 'hidden' }}>
               {customers.length === 0 ? (
                 <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>Aucun client pour le moment.</div>
               ) : (
                 <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                       <tr style={{ background: '#1a1a1a', borderBottom: '1px solid #333' }}>
                         <th style={{ padding: '1rem', color: '#888', fontWeight: 500, fontSize: '0.85rem' }}>Client</th>
                         <th style={{ padding: '1rem', color: '#888', fontWeight: 500, fontSize: '0.85rem' }}>Téléphone</th>
                         <th style={{ padding: '1rem', color: '#888', fontWeight: 500, fontSize: '0.85rem' }}>Points</th>
                         <th style={{ padding: '1rem', color: '#888', fontWeight: 500, fontSize: '0.85rem' }}>Niveau</th>
                       </tr>
                    </thead>
                    <tbody>
                      {customers.slice(0, 10).map((c: any) => (
                        <tr key={c.id} style={{ borderBottom: '1px solid #222' }}>
                           <td style={{ padding: '1rem' }}>{c.first_name} {c.last_name}</td>
                           <td style={{ padding: '1rem', fontFamily: 'monospace', color: '#aaa' }}>{c.phone}</td>
                           <td style={{ padding: '1rem', color: '#ffd700', fontWeight: 'bold' }}>{c.points}</td>
                           <td style={{ padding: '1rem' }}><span style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', background: '#333', fontSize: '0.75rem', textTransform: 'uppercase' }}>{c.tier}</span></td>
                        </tr>
                      ))}
                    </tbody>
                 </table>
               )}
            </div>
         </div>
      </div>
    </div>
  )
}
