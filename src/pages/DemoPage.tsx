import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import HomePage from './HomePage'

export default function DemoPage() {
  const navigate = useNavigate()

  useEffect(() => {
    // Open the B2B Partner Demo form immediately
    window.dispatchEvent(new Event('montam:openPartner'))
    
    // Clean up the URL so that if they close the form, they are naturally on the Homepage
    navigate('/', { replace: true })
  }, [navigate])

  // Render HomePage behind the modal so it looks like a natural deep-link popup
  return <HomePage />
}
