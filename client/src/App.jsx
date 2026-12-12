import React, { useState, useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PujaServices from './components/PujaServices';
import { trackConversionAction, trackPageView } from './utils/analytics';

const ContactPage = lazy(() => import('./components/ContactPage'));
const AboutPage = lazy(() => import('./components/AboutPage'));
const TeamSection = lazy(() => import('./components/TeamSection'));
const Testimonials = lazy(() => import('./components/Testimonials'));
const CoverageSection = lazy(() => import('./components/CoverageSection'));
const StatsCounter = lazy(() => import('./components/StatsCounter'));
const FAQAccordion = lazy(() => import('./components/FAQAccordion'));
const FinalCTA = lazy(() => import('./components/FinalCTA'));
const Footer = lazy(() => import('./components/Footer'));
const FloatingWidgets = lazy(() => import('./components/FloatingWidgets'));
const AdminModal = lazy(() => import('./components/AdminModal'));
const SmartReviewFunnel = lazy(() => import('./components/SmartReviewFunnel'));

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      localStorage.removeItem('site_lang');
      return sessionStorage.getItem('site_lang') || 'en';
    } catch {
      return 'en';
    }
  }); // Default to English on new link open; retains chosen language on page refresh
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [bookingCount, setBookingCount] = useState(0);

  const isReviewUrl = () => {
    const p = window.location.pathname.toLowerCase();
    const h = window.location.hash.toLowerCase();
    return p.startsWith('/review') || h === '#review';
  };
  const [showReviewPage, setShowReviewPage] = useState(isReviewUrl);

  const isContactUrl = () => {
    const p = window.location.pathname.toLowerCase();
    const h = window.location.hash.toLowerCase();
    return p.startsWith('/contact') || h === '#contact';
  };
  const [showContactPage, setShowContactPage] = useState(false);

  const isAboutUrl = () => {
    const p = window.location.pathname.toLowerCase();
    const h = window.location.hash.toLowerCase();
    return p.startsWith('/about') || h === '#about';
  };
  const [showAboutPage, setShowAboutPage] = useState(false);

  useEffect(() => {
    // Prevent auto-scroll on refresh so top shloka & navbar always start at (0, 0)
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    // Clean any subpaths or service slugs so every URL seamlessly becomes '/'
    const pPath = window.location.pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
    const isSpecialPath = pPath.startsWith('about') || pPath.startsWith('contact') || pPath.startsWith('review') || pPath.startsWith('api');
    if (pPath && !isSpecialPath) {
      window.history.replaceState(null, '', '/');
    }

    // Always start on Main Page: clear any stale hashes like #contact, #about, #hero from browser history/autocomplete
    if (window.location.hash === '#contact' || window.location.hash === '#about' || window.location.hash === '#hero') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo(0, 0);

    const handleRouteCheck = () => {
      const isRev = isReviewUrl();
      const h = window.location.hash.toLowerCase();
      const p = window.location.pathname.toLowerCase();
      const isCon = p.startsWith('/contact') || h === '#contact';
      const isAbt = p.startsWith('/about') || h === '#about';

      setShowReviewPage(isRev);
      setShowContactPage(isCon);
      setShowAboutPage(isAbt);

      // Dynamic SEO Title, Description & Canonical Updates
      const canonicalLink = document.querySelector('link[rel="canonical"]');
      const metaDesc = document.querySelector('meta[name="description"]');

      if (isAbt) {
        document.title = "About Us | North Indian Hindi Pandit in Hyderabad";
        if (canonicalLink) canonicalLink.setAttribute('href', 'https://www.northhindipandit.in/about');
        if (metaDesc) metaDesc.setAttribute('content', 'Learn about our 20+ yrs experienced Varanasi & Ayodhya Vedic Pandits in Hyderabad & Secunderabad. Authentic Hindi Puja & pure Samagri.');
      } else if (isCon) {
        document.title = "Contact Us | North Indian Hindi Pandit in Hyderabad";
        if (canonicalLink) canonicalLink.setAttribute('href', 'https://www.northhindipandit.in/contact');
        if (metaDesc) metaDesc.setAttribute('content', 'Contact our senior North Indian Hindi Pandits in Hyderabad for Shubh Muhurat, Grihapravesh, Satyanarayan Puja & Hawan. Call +91 91830 89880.');
      } else if (isRev) {
        document.title = "Devotee Reviews | North Indian Hindi Pandit Hyderabad";
        if (canonicalLink) canonicalLink.setAttribute('href', 'https://www.northhindipandit.in/review');
        if (metaDesc) metaDesc.setAttribute('content', 'Read verified 5-star devotee reviews for our North Indian Hindi Pandits in Hyderabad across Grihapravesh, Satyanarayan Katha & Rudrabhishek.');
      } else {
        document.title = "North Indian Hindi Pandit in Hyderabad | Vedic Puja & Hawan";
        if (canonicalLink) canonicalLink.setAttribute('href', 'https://www.northhindipandit.in/');
        if (metaDesc) metaDesc.setAttribute('content', 'Book 20+ yrs experienced North Indian Hindi Pandits in Hyderabad for Grihapravesh, Satyanarayan & Hawan with pure Samagri. Call +91 91830 89880.');
      }

      if (window.location.hash === '#admin' || window.location.search.includes('admin=true')) {
        setAdminModalOpen(true);
      }
    };
    handleRouteCheck();
    window.addEventListener('hashchange', handleRouteCheck);
    window.addEventListener('popstate', handleRouteCheck);
    return () => {
      window.removeEventListener('hashchange', handleRouteCheck);
      window.removeEventListener('popstate', handleRouteCheck);
    };
  }, []);

  // Track all Call (tel:) & WhatsApp (wa.me) conversion clicks globally for GTM & Google Ads
  useEffect(() => {
    const handleGlobalConversionClick = (e) => {
      const anchor = e.target.closest('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const label = (anchor.textContent || anchor.getAttribute('aria-label') || '').trim().slice(0, 80);

      if (href.startsWith('tel:')) {
        trackConversionAction({
          eventName: 'phone_call_click',
          conversionType: 'phone_call',
          label: label || href,
          url: href
        });
      } else if (href.includes('wa.me') || href.includes('whatsapp.com')) {
        trackConversionAction({
          eventName: 'whatsapp_click',
          conversionType: 'whatsapp',
          label: label || 'WhatsApp Chat',
          url: href
        });
      }
    };

    document.addEventListener('click', handleGlobalConversionClick);
    return () => document.removeEventListener('click', handleGlobalConversionClick);
  }, []);

  // Track virtual page views in GTM when SPA sub-views open
  useEffect(() => {
    if (showAboutPage) trackPageView('/about', 'About Us | North Indian Hindi Pandit');
    else if (showContactPage) trackPageView('/contact', 'Contact Us | North Indian Hindi Pandit');
    else if (showReviewPage) trackPageView('/review', 'Devotee Reviews | North Indian Hindi Pandit');
  }, [showAboutPage, showContactPage, showReviewPage]);

  const handleLanguageChange = (newLang) => {
    try {
      sessionStorage.setItem('site_lang', newLang);
      localStorage.removeItem('site_lang');
    } catch {}
    setLang(newLang);
  };

  const scrollToHero = () => {
    const el = document.getElementById('hero');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const [selectedPuja, setSelectedPuja] = useState(null);

  const handleBookingSuccess = (newBooking) => {
    setBookingCount((prev) => prev + 1);
  };

  const handleSelectPuja = (puja) => {
    const rawName = typeof puja === 'string' ? puja : (puja?.name || puja?.title || '');
    setSelectedPuja({ name: rawName, timestamp: Date.now() });
    scrollToHero();
  };

  const handleSelectPandit = (panditName) => {
    scrollToHero();
    const nameInput = document.querySelector('input[type="text"]');
    if (nameInput) {
      nameInput.focus();
    }
  };

  const handleOpenContact = () => {
    window.history.pushState(null, '', '#contact');
    setShowContactPage(true);
    setShowReviewPage(false);
          setShowAboutPage(false);
    setShowAboutPage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHomeFromContact = () => {
    window.history.pushState(null, '', '/');
    setShowContactPage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookNowFromContact = () => {
    window.history.pushState(null, '', '/');
    setShowContactPage(false);
    setTimeout(() => {
      scrollToHero();
    }, 150);
  };

  const handleOpenAbout = () => {
    window.history.pushState(null, '', '#about');
    setShowAboutPage(true);
    setShowContactPage(false);
    setShowReviewPage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoHomeFromAbout = () => {
    window.history.pushState(null, '', '/');
    setShowAboutPage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookNowFromAbout = () => {
    window.history.pushState(null, '', '/');
    setShowAboutPage(false);
    setTimeout(() => {
      scrollToHero();
    }, 150);
  };



  if (showReviewPage) {
    return (
      <Suspense fallback={null}>
        <SmartReviewFunnel
          onGoHome={() => {
            window.history.pushState(null, '', '/');
            setShowReviewPage(false);
            window.scrollTo(0, 0);
          }}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      {/* 1. Header with Sacred Mantra Ticker, Crest Logo, Om, Language Switcher, and Call button */}
      <Navbar
        onOpenBooking={() => {
          if (showContactPage) {
            handleGoHomeFromContact();
            setTimeout(scrollToHero, 150);
          } else if (showAboutPage) {
            handleGoHomeFromAbout();
            setTimeout(scrollToHero, 150);
          } else {
            scrollToHero();
          }
        }}
        onOpenContact={handleOpenContact}
        onOpenAbout={handleOpenAbout}
        onGoHome={() => {
          if (showContactPage) handleGoHomeFromContact();
          if (showAboutPage) handleGoHomeFromAbout();
          window.history.pushState(null, '', '/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdmin={() => setAdminModalOpen(true)}
        bookingCount={bookingCount}
        currentLang={lang}
        onSelectLang={handleLanguageChange}
      />

      <main className="flex-1 w-full" style={{ width: '100%' }}>
        <Suspense fallback={null}>
          {showContactPage ? (
            <ContactPage
              onGoHome={handleGoHomeFromContact}
              onBookNow={handleBookNowFromContact}
              currentLang={lang}
            />
          ) : showAboutPage ? (
            <AboutPage
              onGoHome={handleGoHomeFromAbout}
              onBookNow={handleBookNowFromAbout}
              currentLang={lang}
            />
          ) : (
            <>
              {/* 2. Hero Section with Rotating Mandala, Floating Particles, Trust Bar & Glass Lead Form */}
              <Hero
                onBookingSuccess={handleBookingSuccess}
                currentLang={lang}
                selectedPuja={selectedPuja}
              />

              {/* 3. Popular Puja Services Showcase */}
              <PujaServices onSelectPuja={handleSelectPuja} currentLang={lang} />

              {/* 4. Our Senior Verified Acharyas & Pandits (Team Section) */}
              <TeamSection onSelectPandit={handleSelectPandit} currentLang={lang} />

              {/* 5. 15,000+ Families Blessed (Marquee Track) */}
              <Testimonials currentLang={lang} />

              {/* 6. Coverage Localities & Interactive Map */}
              <CoverageSection currentLang={lang} />

              {/* 7. Key Performance Stats Counter */}
              <StatsCounter currentLang={lang} />

              {/* 8. Frequently Asked Questions Accordion */}
              <FAQAccordion currentLang={lang} />

              {/* 9. Final Call-to-Action Banner */}
              <FinalCTA currentLang={lang} />
            </>
          )}
        </Suspense>
      </main>

      {/* 10. Master Footer */}
      <Suspense fallback={null}>
        <Footer onOpenBooking={scrollToHero} currentLang={lang} />
      </Suspense>

      {/* 11. Floating Call/WhatsApp Mobile Sticky Bar & Desktop Widget */}
      <Suspense fallback={null}>
        <FloatingWidgets currentLang={lang} />
      </Suspense>

      {/* 12. Admin Database Modal (Connects to Node.js Backend API) */}
      {adminModalOpen && (
        <Suspense fallback={null}>
          <AdminModal
            isOpen={adminModalOpen}
            onClose={() => setAdminModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
