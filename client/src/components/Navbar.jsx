import React, { useState, useEffect, useRef } from 'react';
import LanguageSwitcher from './LanguageSwitcher';
import { translations } from '../translations';
import { SITE_CONFIG } from '../config/siteConfig';

export default function Navbar({ onOpenBooking, onOpenAdmin, onOpenContact, onOpenAbout, onGoHome, bookingCount = 0, currentLang = 'en', onSelectLang }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerMasterRef = useRef(null);
  const t = translations[currentLang] || translations.en;

  // Keep --header-total-height exactly matched to rendered header height on ALL screens (eliminates white gap under navbar)
  useEffect(() => {
    const el = headerMasterRef.current;
    if (!el || typeof window === 'undefined') return;
    const syncHeaderHeight = () => {
      const h = Math.floor(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--header-total-height', `${h}px`);
      }
    };
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(syncHeaderHeight);
      ro.observe(el);
    }
    return () => {
      window.removeEventListener('resize', syncHeaderHeight);
      if (ro) ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
      if (window.scrollY > 150) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div ref={headerMasterRef} className="sticky-header-master">
      {/* Sacred Top Shloka Ticker Banner */}
      <div className="shloka-ticker">
        <div className="shloka-track">
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ ॐ श्री गणेशाय नमः ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ ॐ नमः शिवाय ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ हरे राम हरे राम राम राम हरे हरे, हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ ॐ नमो भगवते वासुदेवाय ॥</span>

          {/* Seamless Infinite Loop Duplicate */}
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ ॐ श्री गणेशाय नमः ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ ॐ नमः शिवाय ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ हरे राम हरे राम राम राम हरे हरे, हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ॥</span>
          <span style={{ margin: '0 24px', color: '#FFFFFF' }}>॥ ॐ नमो भगवते वासुदेवाय ॥</span>
        </div>
      </div>

      <header
        id="siteHeader"
        style={{
          background: '#FFFDF8'
        }}
      >
        <div className="header-container">
          <a
            href="/"
            className="header-logo"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              if (onGoHome) onGoHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
              if (window.location.hash) {
                window.history.replaceState(null, '', window.location.pathname);
              }
            }}
          >
            <div className="logo-crest" title={SITE_CONFIG.businessName}>
              <img
                src="/logo.webp"
                alt={SITE_CONFIG.businessName}
                className="logo-brand-img"
                width="44"
                height="44"
                decoding="async"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallback) {
                    e.currentTarget.dataset.fallback = '1';
                    e.currentTarget.src = '/logo.png';
                  }
                }}
              />
            </div>
            <div className="logo-text-wrap">
              <div className="logo-name">
                {SITE_CONFIG.businessName}
              </div>
              <div className="logo-underline"></div>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="header-nav">
            <a href="#services" onClick={() => { if (onGoHome) onGoHome(); }}>{t.navServices}</a>
            <a href="/about" onClick={(e) => { e.preventDefault(); if (onOpenAbout) onOpenAbout(); }}>{t.navAbout || 'About Us'}</a>
            <a href="/contact" onClick={(e) => { e.preventDefault(); if (onOpenContact) onOpenContact(); }}>{t.navContact || 'Contact Us'}</a>
            <a href="#team" onClick={() => { if (onGoHome) onGoHome(); }}>{t.navPandits}</a>
            <a href="#testimonials" onClick={() => { if (onGoHome) onGoHome(); }}>{t.navReviews}</a>
            <a href="#coverage" onClick={() => { if (onGoHome) onGoHome(); }}>{t.navCoverage}</a>
          </nav>

          {/* Right Actions: Call + Language Switcher + Mobile Menu Toggle */}
          <div className="header-actions-wrap">

            {/* Direct Call CTA Button */}
            <a
              href="tel:+919183089880"
              className="header-call-btn"
              title="Call Us Directly"
            >
              <svg
                className="call-icon"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .82h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
              </svg>
              <span className="call-btn-text">+91 91830 89880</span>
            </a>

            {/* Multi-Language Switcher (in between Call and Menu) */}
            <LanguageSwitcher currentLang={currentLang} onSelectLang={onSelectLang} />

            {/* Mobile Hamburger Menu Toggle Button with Smooth Animated 3-Line to Cross */}
            <button
              type="button"
              className={`mobile-menu-btn ${mobileMenuOpen ? 'is-active' : ''}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
            >
              <span className="hamburger-icon-wrap" aria-hidden="true">
                <span className="h-bar h-bar-top"></span>
                <span className="h-bar h-bar-mid"></span>
                <span className="h-bar h-bar-bot"></span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Dimmed Backdrop for Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Navigation Dropdown Drawer */}
      {mobileMenuOpen && (
        <nav className="mobile-nav-drawer">
          {/* Mobile Language Switcher */}
          <LanguageSwitcher currentLang={currentLang} onSelectLang={onSelectLang} isMobileDrawer={true} />
          <a href="#services" className="mobile-nav-link" onClick={() => { setMobileMenuOpen(false); if (onGoHome) onGoHome(); }}>
            <span>🔱 {t.navServices}</span>
            <span>→</span>
          </a>
          <a
            href="/about"
            className="mobile-nav-link"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              if (onOpenAbout) onOpenAbout();
            }}
          >
            <span>📜 {t.navAbout || 'About Us'}</span>
            <span>→</span>
          </a>
          <a
            href="/contact"
            className="mobile-nav-link"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              if (onOpenContact) onOpenContact();
            }}
          >
            <span>📞 {t.navContact || 'Contact Us'}</span>
            <span>→</span>
          </a>
          <a href="#team" className="mobile-nav-link" onClick={() => { setMobileMenuOpen(false); if (onGoHome) onGoHome(); }}>
            <span>🙏 {t.navPandits}</span>
            <span>→</span>
          </a>
          <a href="#testimonials" className="mobile-nav-link" onClick={() => { setMobileMenuOpen(false); if (onGoHome) onGoHome(); }}>
            <span>⭐ {t.navReviews}</span>
            <span>→</span>
          </a>
          <a href="#coverage" className="mobile-nav-link" onClick={() => { setMobileMenuOpen(false); if (onGoHome) onGoHome(); }}>
            <span>📍 {t.navCoverage}</span>
            <span>→</span>
          </a>
        </nav>
      )}
    </div>
  );
}
