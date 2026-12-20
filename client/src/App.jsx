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
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const DynamicServicePage = lazy(() => import('./components/DynamicServicePage'));
const DynamicBlogPage = lazy(() => import('./components/DynamicBlogPage'));
const SmartReviewFunnel = lazy(() => import('./components/SmartReviewFunnel'));
const BookingPopupModal = lazy(() => import('./components/BookingPopupModal'));

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      localStorage.removeItem('site_lang');
      return sessionStorage.getItem('site_lang') || 'en';
    } catch {
      return 'en';
    }
  }); // Default to English on new link open; retains chosen language on page refresh
  const [bookingCount, setBookingCount] = useState(0);
  const [siteSettings, setSiteSettings] = useState(null);
  const [dynamicServices, setDynamicServices] = useState([]);
  const [dynamicPandits, setDynamicPandits] = useState([]);
  const [seoList, setSeoList] = useState([]);
  const [showAdminPage, setShowAdminPage] = useState(() => {
    const p = window.location.pathname.toLowerCase();
    return p.startsWith('/admin') || window.location.hash === '#admin' || window.location.search.includes('admin=true');
  });
  const [serviceSlug, setServiceSlug] = useState(() => {
    const m = window.location.pathname.match(/^\/services\/([^/]+)/i);
    return m ? decodeURIComponent(m[1]) : '';
  });
  const [blogSlug, setBlogSlug] = useState(() => {
    const m = window.location.pathname.match(/^\/blog\/([^/]+)/i);
    return m ? decodeURIComponent(m[1]) : '';
  });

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
    // Global delegated tracking for all tel: and WhatsApp clicks across every page
    const handleGlobalConversionClick = (e) => {
      const anchor = e.target?.closest?.('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (href.startsWith('tel:')) {
        trackConversionAction({
          eventName: 'call_click',
          conversionType: 'phone',
          label: anchor.textContent?.trim().slice(0, 60) || 'tel_link',
          url: href
        });
      } else if (href.includes('wa.me/') || href.includes('api.whatsapp.com')) {
        trackConversionAction({
          eventName: 'whatsapp_click',
          conversionType: 'whatsapp',
          label: anchor.textContent?.trim().slice(0, 60) || 'whatsapp_link',
          url: href
        });
      }
    };
    document.addEventListener('click', handleGlobalConversionClick);
    return () => document.removeEventListener('click', handleGlobalConversionClick);
  }, []);

  useEffect(() => {
    // Prevent auto-scroll on refresh so top shloka & navbar always start at (0, 0)
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    // Allow /about, /contact, /review, /admin, /services/*, /blog/*, /api
    const pPath = window.location.pathname.toLowerCase().replace(/^\/+|\/+$/g, '');
    const isSpecialPath =
      pPath.startsWith('about') ||
      pPath.startsWith('contact') ||
      pPath.startsWith('review') ||
      pPath.startsWith('admin') ||
      pPath.startsWith('services') ||
      pPath.startsWith('blog') ||
      pPath.startsWith('api');
    if (pPath && !isSpecialPath) {
      window.history.replaceState(null, '', '/');
    }

    // Redirect #admin or ?admin=true cleanly to /admin
    if (window.location.hash === '#admin' || window.location.search.includes('admin=true')) {
      window.history.replaceState(null, '', '/admin');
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
      const isAdm = p.startsWith('/admin') || h === '#admin' || window.location.search.includes('admin=true');
      if (isAdm && !p.startsWith('/admin')) {
        window.history.replaceState(null, '', '/admin');
      }

      const srvMatch = window.location.pathname.match(/^\/services\/([^/]+)/i);
      const blgMatch = window.location.pathname.match(/^\/blog\/([^/]+)/i);
      setShowAdminPage(isAdm);
      setServiceSlug(srvMatch ? decodeURIComponent(srvMatch[1]) : '');
      setBlogSlug(blgMatch ? decodeURIComponent(blgMatch[1]) : '');

      const isCon = p.startsWith('/contact') || h === '#contact';
      const isAbt = p.startsWith('/about') || h === '#about';

      setShowReviewPage(isRev);
      setShowContactPage(isCon);
      setShowAboutPage(isAbt);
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

  // Fetch dynamic public CMS data (with safe fallback to static data if offline)
  useEffect(() => {
    if (showAdminPage) return;
    Promise.allSettled([
      fetch('/api/public/settings').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/public/services').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/public/seo').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/public/pandits').then((r) => (r.ok ? r.json() : null))
    ]).then(([setRes, srvRes, seoRes, panRes]) => {
      if (setRes.status === 'fulfilled' && setRes.value?.settings) {
        setSiteSettings(setRes.value.settings);
      }
      if (srvRes.status === 'fulfilled' && Array.isArray(srvRes.value?.items)) {
        setDynamicServices(srvRes.value.items);
      }
      if (seoRes.status === 'fulfilled' && Array.isArray(seoRes.value?.items)) {
        setSeoList(seoRes.value.items);
      }
      if (panRes.status === 'fulfilled' && Array.isArray(panRes.value?.items)) {
        setDynamicPandits(panRes.value.items);
      }
    });
  }, [showAdminPage]);

  // Apply dynamic SEO & LocalBusiness JSON-LD from Admin Settings/SEO Manager
  useEffect(() => {
    if (showAdminPage || serviceSlug || blogSlug) return;
    const pageKey = showAboutPage ? 'about' : showContactPage ? 'contact' : showReviewPage ? 'review' : 'home';
    const seoEntry = seoList.find((s) => s.pageKey === pageKey);
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    const metaDesc = document.querySelector('meta[name="description"]');
    const ogImage = document.querySelector('meta[property="og:image"]');

    if (seoEntry) {
      if (pageKey !== 'home' && seoEntry.metaTitle) document.title = seoEntry.metaTitle;
      if (metaDesc && seoEntry.metaDescription) metaDesc.setAttribute('content', seoEntry.metaDescription);
      if (canonicalLink && seoEntry.canonicalUrl) canonicalLink.setAttribute('href', seoEntry.canonicalUrl);
      if (ogImage && seoEntry.ogImage) ogImage.setAttribute('content', seoEntry.ogImage);
    }

    if (siteSettings) {
      let ldScript = document.getElementById('dynamic-localbusiness-jsonld');
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.id = 'dynamic-localbusiness-jsonld';
        ldScript.type = 'application/ld+json';
        document.head.appendChild(ldScript);
      }
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: siteSettings.businessName || 'North Hindi Pandit',
        telephone: siteSettings.primaryPhone || '+91 91830 89880',
        email: siteSettings.email || 'contact@northhindipandit.in',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Hyderabad',
          addressRegion: 'Telangana',
          addressCountry: 'IN',
          streetAddress: siteSettings.address || 'Hyderabad & Secunderabad'
        },
        areaServed: (siteSettings.serviceAreas || 'Hyderabad, Secunderabad').split(',').map((a) => a.trim()),
        openingHours: siteSettings.workingHours || 'Mo-Su 05:00-22:30',
        url: 'https://www.northhindipandit.in/'
      });
    }
  }, [showAdminPage, showAboutPage, showContactPage, showReviewPage, serviceSlug, blogSlug, seoList, siteSettings]);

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
  const [bookingModal, setBookingModal] = useState({ open: false, puja: '', pandit: '' });

  useEffect(() => {
    if (serviceSlug || blogSlug) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [serviceSlug, blogSlug]);

  const handleBookingSuccess = (newBooking) => {
    setBookingCount((prev) => prev + 1);
  };

  const handleSelectPuja = (puja) => {
    const rawName = typeof puja === 'string' ? puja : (puja?.name || puja?.title || '');
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setBookingModal({ open: true, puja: rawName, pandit: '' });
    } else {
      setSelectedPuja({ name: rawName, timestamp: Date.now() });
      scrollToHero();
    }
  };

  const handleSelectPandit = (panditName) => {
    const rawPandit = typeof panditName === 'string' ? panditName : (panditName?.name || '');
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setBookingModal({ open: true, puja: '', pandit: rawPandit });
    } else {
      scrollToHero();
      const nameInput = document.querySelector('#hero input[type="text"]');
      if (nameInput) {
        nameInput.focus();
      }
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



  if (showAdminPage) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-600">Loading Admin Panel...</div>}>
        <AdminLayout />
      </Suspense>
    );
  }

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
      {siteSettings?.announcementEnabled && siteSettings?.announcementText && (
        <div className="bg-gradient-to-r from-[#800020] via-[#EA580C] to-[#800020] text-white text-center text-xs sm:text-sm font-semibold py-2 px-4">
          {siteSettings.announcementText}
        </div>
      )}

      {/* 1. Header with Sacred Mantra Ticker, Crest Logo, Om, Language Switcher, and Call button */}
      <Navbar
        onOpenBooking={() => {
          if (showContactPage || showAboutPage || serviceSlug || blogSlug) {
            window.history.pushState(null, '', '/');
            setShowContactPage(false);
            setShowAboutPage(false);
            setServiceSlug('');
            setBlogSlug('');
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
          setServiceSlug('');
          setBlogSlug('');
          window.history.pushState(null, '', '/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdmin={() => {
          window.history.pushState(null, '', '/admin');
          setShowAdminPage(true);
        }}
        bookingCount={bookingCount}
        currentLang={lang}
        onSelectLang={handleLanguageChange}
      />

      <main className="flex-1 w-full" style={{ width: '100%', minHeight: '100vh' }}>
        {serviceSlug ? (
          <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2]" />}>
            <DynamicServicePage
              slug={serviceSlug}
              siteSettings={siteSettings}
              onGoHome={() => {
                window.history.pushState(null, '', '/');
                setServiceSlug('');
                window.scrollTo(0, 0);
              }}
              onBookNow={(pujaTitle) => {
                window.history.pushState(null, '', '/');
                setServiceSlug('');
                handleSelectPuja({ name: pujaTitle });
              }}
            />
          </Suspense>
        ) : blogSlug ? (
          <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2]" />}>
            <DynamicBlogPage
              slug={blogSlug}
              onGoHome={() => {
                window.history.pushState(null, '', '/');
                setBlogSlug('');
                window.scrollTo(0, 0);
              }}
            />
          </Suspense>
        ) : showContactPage ? (
          <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2]" />}>
            <ContactPage
              onGoHome={handleGoHomeFromContact}
              onBookNow={handleBookNowFromContact}
              currentLang={lang}
            />
          </Suspense>
        ) : showAboutPage ? (
          <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2]" />}>
            <AboutPage
              onGoHome={handleGoHomeFromAbout}
              onBookNow={handleBookNowFromAbout}
              currentLang={lang}
            />
          </Suspense>
        ) : (
          <>
            {/* 2. Hero Section - Eagerly rendered on frame 1 so landing page always appears first */}
            <Hero
              onBookingSuccess={handleBookingSuccess}
              currentLang={lang}
              selectedPuja={selectedPuja}
              dynamicServices={dynamicServices}
              siteSettings={siteSettings}
            />

            {/* 3. Popular Puja Services Showcase - Eagerly rendered */}
            <PujaServices onSelectPuja={handleSelectPuja} currentLang={lang} dynamicServices={dynamicServices} />

            {/* Below-the-fold lazy sections */}
            <Suspense fallback={<div style={{ minHeight: '400px' }} />}>
              {/* 4. Our Senior Verified Acharyas & Pandits (Team Section) */}
              <TeamSection onSelectPandit={handleSelectPandit} currentLang={lang} dynamicPandits={dynamicPandits} />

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
            </Suspense>
          </>
        )}
      </main>

      {/* 10. Master Footer */}
      <Suspense fallback={null}>
        <Footer onOpenBooking={scrollToHero} currentLang={lang} siteSettings={siteSettings} />
      </Suspense>

      {/* 11. Floating Call/WhatsApp Mobile Sticky Bar & Desktop Widget */}
      <Suspense fallback={null}>
        <FloatingWidgets currentLang={lang} />
      </Suspense>

      {/* 12. Quick Booking Popup Modal (Opens directly when clicking any Puja or Pandit card) */}
      <Suspense fallback={null}>
        <BookingPopupModal
          open={bookingModal.open}
          onClose={() => setBookingModal({ open: false, puja: '', pandit: '' })}
          initialPuja={bookingModal.puja}
          initialPandit={bookingModal.pandit}
          currentLang={lang}
          dynamicServices={dynamicServices}
          onBookingSuccess={handleBookingSuccess}
        />
      </Suspense>
    </div>
  );
}
