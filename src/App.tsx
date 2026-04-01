import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar/Navbar'
import HomePage from './pages/HomePage'
import DemoPage from './pages/DemoPage'
import JoinPage from './pages/JoinPage'
import ScannerPage from './pages/ScannerPage'
import CardPage from './pages/CardPage'
import AdminPage from './pages/AdminPage'
import ShopAdminPage from './pages/ShopAdminPage'
import PartnerFlow from './components/PartnerFlow/PartnerFlow'

export default function App() {
  const [partnerOpen, setPartnerOpen] = useState(false)

  // Listen for the custom event fired by any page component
  useEffect(() => {
    const handler = () => setPartnerOpen(true)
    window.addEventListener('montam:openPartner', handler)
    return () => window.removeEventListener('montam:openPartner', handler)
  }, [])

  return (
    <>
      <Routes>
        {/* Secret admin route — no link from public site */}
        <Route path="/montam-admin-2f9k" element={<AdminPage />} />

        {/* Public routes */}
        <Route path="/*" element={
          <>
            <Navbar onPartnerClick={() => setPartnerOpen(true)} />
            <Routes>
              <Route path="/" element={<HomePage />} />
              {/* Prioritize /join/demo to intercept B2B lead generation */}
              <Route path="/join/demo" element={<DemoPage />} />
              <Route path="/join/:shopSlug" element={<JoinPage />} />
              {/* Isolated Mini-Admin for Shop Owner */}
              <Route path="/admin/:shopSlug" element={<ShopAdminPage />} />
              <Route path="/scanner" element={<ScannerPage />} />
              <Route path="/card/:cardId" element={<CardPage />} />
            </Routes>
          </>
        } />
      </Routes>

      {/* Single global PartnerFlow modal instance — available on every page */}
      <PartnerFlow open={partnerOpen} onClose={() => setPartnerOpen(false)} />
    </>
  )
}
