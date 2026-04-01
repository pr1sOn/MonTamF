import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './Navbar.module.css'

interface NavbarProps {
  onPartnerClick: () => void
}

export default function Navbar({ onPartnerClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setMenuOpen(false), [location])

  const navLinks = [
    { href: '#features', label: 'Fonctionnalités' },
    { href: '#wallet', label: 'Wallet' },
    { href: '#programme', label: 'Tarifs' },
  ]

  return (
    <motion.nav
      className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={styles.inner}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <div className={styles.logoMark}>M</div>
          <span className={styles.logoText}>Montam</span>
        </Link>

        {/* Desktop Links */}
        <div className={styles.links}>
          {navLinks.map(link => (
            <a key={link.href} href={link.href} className={styles.navLink}>
              {link.label}
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className={styles.cta}>
          <button
            id="nav-devenir-partenaire-btn"
            className={styles.ctaBtn}
            onClick={onPartnerClick}
          >
            Devenir Partenaire
          </button>
          {/* Hamburger */}
          <button
            className={styles.hamburger}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
            id="nav-hamburger"
          >
            <span className={menuOpen ? styles.barOpen : ''} />
            <span className={menuOpen ? styles.barOpen : ''} />
            <span className={menuOpen ? styles.barOpen : ''} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {navLinks.map(link => (
              <a key={link.href} href={link.href} className={styles.mobileLink}>
                {link.label}
              </a>
            ))}
            <button
              className={styles.mobileCta}
              onClick={() => { setMenuOpen(false); onPartnerClick() }}
              id="mobile-devenir-partenaire-btn"
            >
              Devenir Partenaire — كن شريكاً
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
