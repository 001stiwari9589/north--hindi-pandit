import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Mail,
  MapPin,
  Sparkles,
  ShieldCheck,
  Award,
  Flame,
  Clock,
  HeartHandshake,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { translations } from '../translations';

const HERO_SLIDES = [
  { url: '/vedic_pandit_hawan.webp', title: 'Sacred Hawan & Vedic Acharyas' },
  { url: '/images/grihapravesh_puja.webp', title: 'Grihapravesh Vastu Puja' },
  { url: '/images/rudrabhishek_puja.webp', title: 'Maha Rudrabhishek' },
  { url: '/images/satyanarayan_puja.webp', title: 'Satyanarayan Katha' },
  { url: '/images/ganesh_hawan.webp', title: 'Ganesh Pujan & Hawan' }
];

export default function AboutPage({ onGoHome, onBookNow, currentLang = 'en' }) {
  const t = translations[currentLang] || translations.en;
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Auto-rotating background slideshow (every 2.8 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const handleReturnHome = () => {
    if (onGoHome) {
      onGoHome();
    } else {
      window.location.hash = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBooking = () => {
    if (onBookNow) {
      onBookNow();
    } else {
      handleReturnHome();
    }
  };

  return (
    <div style={{ background: '#FAF7F2', minHeight: '100vh', color: '#221C1B' }}>
      
      {/* SCOPED RESPONSIVE STYLES FOR MOBILE OPTIMIZATION */}
      <style>{`
        @media (max-width: 640px) {
          /* Hide long walls of paragraph text on mobile screens */
          .about-hide-on-mobile {
            display: none !important;
          }
          
          /* Hero Section on Mobile */
          .about-hero-sec {
            min-height: 250px !important;
            padding: 22px 14px 28px !important;
          }
          .about-hero-title {
            font-size: 22px !important;
            margin-bottom: 6px !important;
          }
          .about-hero-sub {
            font-size: 13px !important;
            margin-bottom: 12px !important;
            line-height: 1.4 !important;
          }
          .about-hero-badge {
            font-size: 11px !important;
            padding: 3px 12px !important;
            margin-bottom: 8px !important;
          }

          /* Mission Card on Mobile */
          .about-mission-card {
            padding: 16px 14px !important;
            border-radius: 16px !important;
            margin-bottom: 20px !important;
            gap: 16px !important;
          }
          .about-mission-card h2 {
            font-size: 17px !important;
            margin-bottom: 8px !important;
            line-height: 1.35 !important;
          }
          .about-mission-img {
            height: 180px !important;
          }

          /* Core Pillars Grid: clean, compact 2x2 grid on mobile */
          .about-pillars-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 10px !important;
            margin-bottom: 20px !important;
          }
          .about-pillar-card {
            padding: 12px 10px !important;
            border-radius: 12px !important;
          }
          .about-pillar-card .pillar-icon-box {
            width: 34px !important;
            height: 34px !important;
            margin-bottom: 8px !important;
          }
          .about-pillar-card .pillar-icon-box svg {
            width: 17px !important;
            height: 17px !important;
          }
          .about-pillar-card h3 {
            font-size: 13px !important;
            margin: 0 !important;
            line-height: 1.3 !important;
          }
          .about-pillar-card p {
            display: none !important;
          }

          /* Dual Photo Cards on Mobile */
          .about-dual-grid {
            gap: 12px !important;
            margin-bottom: 20px !important;
          }
          .about-dual-card img {
            height: 130px !important;
          }
          .about-dual-card .dual-text-wrap {
            padding: 10px 12px !important;
          }
          .about-dual-card h4 {
            font-size: 14px !important;
            margin-bottom: 0 !important;
          }
          .about-dual-card p {
            display: none !important;
          }

          /* Bottom Action Card on Mobile */
          .about-action-card {
            padding: 18px 16px !important;
            border-radius: 16px !important;
          }
          .about-action-card button {
            width: 100% !important;
            justify-content: center !important;
            padding: 12px !important;
          }
        }
      `}</style>

      {/* SECTION 1: HERO HEADER WITH FULL-VIEW SLIDESHOW (COMPLETELY TRANSPARENT DIV) */}
      <section className="about-hero-sec" style={{
        position: 'relative',
        background: '#250910',
        color: '#FFFFFF',
        padding: '36px 20px 48px',
        minHeight: '380px',
        borderBottom: '3px solid #C59A4E',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        {/* Animated Background Slides (Full clarity, vivid HD puja images) */}
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${slide.url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: slideIndex === idx ? 1 : 0,
              transform: slideIndex === idx ? 'scale(1.05)' : 'scale(1.0)',
              transition: 'opacity 1.2s ease-in-out, transform 4s ease-out',
              pointerEvents: 'none'
            }}
          />
        ))}

        {/* Soft Natural Vignette (Keeps the background completely visible while making text easy to read) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.40) 100%)',
            pointerEvents: 'none'
          }}
        />

        {/* Hero Foreground Content */}
        <div style={{ maxWidth: '1060px', width: '100%', margin: '0 auto', position: 'relative', zIndex: 2 }}>
          
          {/* Top Bar with Single Arrow Back Button */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
            <button
              onClick={handleReturnHome}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(0, 0, 0, 0.65)',
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                color: '#FAF7F2',
                padding: '7px 18px',
                borderRadius: '100px',
                fontSize: '12.5px',
                fontWeight: '600',
                border: '1.5px solid #C59A4E',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.5)'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0, 0, 0, 0.85)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(0, 0, 0, 0.65)'; }}
            >
              <ArrowLeft style={{ width: '14px', height: '14px', color: '#C59A4E' }} />
              <span>{t.contactBackHome || 'Back to Home'}</span>
            </button>
          </div>

          {/* Center Heading & Subtitle (100% TRANSPARENT - NO BLUE BOX AT ALL) */}
          <div style={{
            textAlign: 'center',
            maxWidth: '740px',
            margin: '0 auto',
            background: 'transparent',
            padding: '4px 8px'
          }}>
            <div className="about-hero-badge" style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(8px)',
              border: '1.5px solid #C59A4E',
              padding: '5px 16px',
              borderRadius: '100px',
              fontSize: '12px',
              color: '#FDE68A',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '12px',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.5)'
            }}>
              <Sparkles style={{ width: '13px', height: '13px', color: '#C59A4E' }} />
              <span>{currentLang === 'hi' ? 'वैदिक परंपरा एवं पवित्र अनुष्ठान' : 'Sanatan Vedic Rituals & Heritage'}</span>
            </div>

            <h1 className="about-hero-title" style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(26px, 4.5vw, 42px)',
              fontWeight: '800',
              color: '#FFFFFF',
              letterSpacing: '-0.5px',
              lineHeight: '1.25',
              margin: '0 0 10px',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.95), 0 4px 24px rgba(0, 0, 0, 0.9), 0 0 5px #000'
            }}>
              {currentLang === 'hi' ? 'नॉर्थ हिंदी पंडित के बारे में' : 'About North Hindi Pandit'}
            </h1>

            <p className="about-hero-sub" style={{
              fontSize: 'clamp(13px, 1.8vw, 17px)',
              color: '#FFFFFF',
              fontWeight: '500',
              margin: '0 auto 16px',
              lineHeight: '1.5',
              textShadow: '0 2px 8px rgba(0, 0, 0, 0.95), 0 4px 18px rgba(0, 0, 0, 0.9), 0 0 4px #000'
            }}>
              {currentLang === 'hi'
                ? 'काशी एवं अयोध्या की पावन वैदिक परंपरा, अब सीधे आपके द्वार'
                : 'Preserving Sacred Vedic Sanatan Traditions with Reverence and Purity'}
            </p>

            {/* Slide Navigation Dots */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={idx}
                  onClick={() => setSlideIndex(idx)}
                  title={slide.title}
                  style={{
                    width: slideIndex === idx ? '24px' : '8px',
                    height: '8px',
                    borderRadius: '100px',
                    background: slideIndex === idx ? '#C59A4E' : 'rgba(255, 255, 255, 0.6)',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'all 0.3s ease',
                    boxShadow: slideIndex === idx ? '0 0 10px #C59A4E' : '0 1px 4px rgba(0,0,0,0.6)'
                  }}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 2: MAIN ABOUT CONTENT */}
      <section style={{ maxWidth: '1060px', margin: '0 auto', padding: '32px 16px 48px' }}>
        
        {/* Intro Mission Card with Side-by-Side Vedic Ritual Image */}
        <div className="about-mission-card" style={{
          background: '#FFFFFF',
          border: '1.5px solid rgba(212, 166, 64, 0.45)',
          borderRadius: '20px',
          padding: '28px',
          boxShadow: '0 8px 24px rgba(7, 21, 43, 0.05)',
          marginBottom: '32px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: '24px',
          alignItems: 'center'
        }}>
          {/* Left Text Column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#C59A4E', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
              <ShieldCheck style={{ width: '14px', height: '14px' }} />
              <span>{currentLang === 'hi' ? 'हमारी पावन परंपरा' : 'Our Sacred Heritage'}</span>
            </div>

            <h2 style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: 'clamp(18px, 2.5vw, 24px)',
              fontWeight: '800',
              color: '#221C1B',
              lineHeight: '1.35',
              margin: '0 0 10px'
            }}>
              {currentLang === 'hi'
                ? 'हैदराबाद एवं संपूर्ण भारत में सर्वश्रेष्ठ उत्तर भारतीय हिंदी व बनारसी वैदिक पंडित'
                : 'Authentic North Indian Hindi & Banarasi Vedic Pandits at Your Doorstep'}
            </h2>

            {/* Paragraph Text: Hidden on mobile to keep page clean & concise */}
            <p className="about-hide-on-mobile" style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.7', margin: '0 0 16px' }}>
              {currentLang === 'hi'
                ? 'North Hindi Pandit काशी विद्वत परिषद एवं अयोध्या वेद-पाठशाला के वरिष्ठ आचार्यों द्वारा संचालित सेवा है। हम गृहप्रवेश, सत्यनारायण कथा, महारुद्राभिषेक, विवाह संस्कार, नवग्रह शांति एवं संपूर्ण पारिवारिक अनुष्ठान पूर्ण विधि-विधान व 100% शुद्ध वैदिक सामग्री के साथ संपन्न कराते हैं।'
                : 'North Hindi Pandit is a dedicated Sanatan Vedic ritual organization led by senior certified Acharyas from Kashi Vidwath Parishad and Ayodhya Ved-Pathshalas. With 20+ years of dedicated ritual mastery, we perform Grihapravesh, Satyanarayan Katha, Vivah Sanskar, Maha Rudrabhishek, Hawan, and family anushthans with exact Sanskrit uccharan and 100% pure authentic samagri.'}
            </p>

            {/* Quick Highlights list (Always visible, punchy & scannable on all screens) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#221C1B', fontWeight: '600' }}>
                <CheckCircle2 style={{ width: '15px', height: '15px', color: '#C59A4E', flexShrink: 0 }} />
                <span>{currentLang === 'hi' ? '100% शास्त्र-सम्मत विधि एवं शुद्ध संस्कृत उच्चारण' : '100% Shastra Sammat Vidhi & Sanskrit Recitation'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#221C1B', fontWeight: '600' }}>
                <CheckCircle2 style={{ width: '15px', height: '15px', color: '#C59A4E', flexShrink: 0 }} />
                <span>{currentLang === 'hi' ? 'देशी गाय का घी, गंगाजल एवं संपूर्ण हवन सामग्री' : 'Pure Desi Cow Ghee, Gangajal & Samagri Included'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#221C1B', fontWeight: '600' }}>
                <CheckCircle2 style={{ width: '15px', height: '15px', color: '#C59A4E', flexShrink: 0 }} />
                <span>{currentLang === 'hi' ? 'हैदराबाद, सिकंदराबाद एवं पैन-इंडिया ई-पूजा सेवा' : 'Doorstep Hyderabad & Live Pan-India E-Puja'}</span>
              </div>
            </div>
          </div>

          {/* Right Image Column (Fitted High-Resolution Ritual Showcase) */}
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'relative',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 8px 24px rgba(7, 21, 43, 0.12)',
              border: '2px solid rgba(212, 166, 64, 0.45)'
            }}>
              <img
                src="/vedic_pandit_hawan.webp"
                alt="North Hindi Pandit Sacred Rituals"
                className="about-mission-img"
                style={{
                  width: '100%',
                  height: '240px',
                  objectFit: 'cover',
                  display: 'block',
                  transition: 'transform 0.4s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.03)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1.0)'; }}
              />
              <div style={{
                position: 'absolute',
                bottom: '10px',
                left: '10px',
                right: '10px',
                background: 'rgba(7, 21, 43, 0.88)',
                backdropFilter: 'blur(6px)',
                padding: '6px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(212, 166, 64, 0.4)',
                color: '#FAF7F2',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#FDE68A' }}>
                  {currentLang === 'hi' ? 'काशी विद्वत परिषद परंपरा' : 'Vedic Kashi Vidwath Tradition'}
                </span>
                <span style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.85)' }}>
                  ★ 4.9/5 Rated
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Core Pillars Grid (Transforms to neat 2x2 compact grid on mobile) */}
        <div className="about-pillars-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          
          {/* Pillar 1 */}
          <div className="about-pillar-card" style={{
            background: '#FFFFFF',
            border: '1.5px solid rgba(212, 166, 64, 0.35)',
            borderRadius: '16px',
            padding: '20px 18px',
            boxShadow: '0 4px 16px rgba(7, 21, 43, 0.04)'
          }}>
            <div className="pillar-icon-box" style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #250910 0%, #400A15 100%)',
              color: '#C59A4E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px'
            }}>
              <Award style={{ width: '20px', height: '20px' }} />
            </div>
            <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '16px', fontWeight: '700', color: '#221C1B', margin: '0 0 6px' }}>
              {currentLang === 'hi' ? '20+ वर्ष वैदिक अनुभव' : '20+ Years Legacy'}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748B', lineHeight: '1.6', margin: 0 }}>
              {currentLang === 'hi'
                ? 'काशी व अयोध्या के दीक्षित ब्राह्मण विद्वान पूर्ण शुद्ध संस्कृत मंत्रोच्चारण के साथ पूजा संपन्न कराते हैं।'
                : 'Scholars from sacred Ved-Pathshalas of Kashi and Ayodhya with precise Sanskrit uccharan.'}
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="about-pillar-card" style={{
            background: '#FFFFFF',
            border: '1.5px solid rgba(212, 166, 64, 0.35)',
            borderRadius: '16px',
            padding: '20px 18px',
            boxShadow: '0 4px 16px rgba(7, 21, 43, 0.04)'
          }}>
            <div className="pillar-icon-box" style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #C59A4E 0%, #E68A00 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px'
            }}>
              <Flame style={{ width: '20px', height: '20px' }} />
            </div>
            <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '16px', fontWeight: '700', color: '#221C1B', margin: '0 0 6px' }}>
              {currentLang === 'hi' ? '100% शुद्ध पूजा सामग्री' : '100% Pure Samagri'}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748B', lineHeight: '1.6', margin: 0 }}>
              {currentLang === 'hi'
                ? 'देशी गाय का घी, पवित्र हवन समिधा, गंगाजल व संपूर्ण कलश सामग्री पंडित जी स्वयं लाते हैं।'
                : 'Pure Desi cow ghee, sacred hawan herbs, Gangajal, and all ritual items arranged with zero hassle.'}
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="about-pillar-card" style={{
            background: '#FFFFFF',
            border: '1.5px solid rgba(212, 166, 64, 0.35)',
            borderRadius: '16px',
            padding: '20px 18px',
            boxShadow: '0 4px 16px rgba(7, 21, 43, 0.04)'
          }}>
            <div className="pillar-icon-box" style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #250910 0%, #221C1B 100%)',
              color: '#C59A4E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px'
            }}>
              <Clock style={{ width: '20px', height: '20px' }} />
            </div>
            <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '16px', fontWeight: '700', color: '#221C1B', margin: '0 0 6px' }}>
              {currentLang === 'hi' ? 'समयबद्ध घर-पहुंच सेवा' : 'Doorstep Arrival'}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748B', lineHeight: '1.6', margin: 0 }}>
              {currentLang === 'hi'
                ? 'हैदराबाद व सिकंदराबाद में 2 से 3 घंटे में त्वरित पंडित जी की उपलब्धता तथा पैन-इंडिया ई-पूजा।'
                : 'Rapid 2-3 hour deployment across Hyderabad & Secunderabad, plus live Pan-India online e-pujas.'}
            </p>
          </div>

          {/* Pillar 4 */}
          <div className="about-pillar-card" style={{
            background: '#FFFFFF',
            border: '1.5px solid rgba(212, 166, 64, 0.35)',
            borderRadius: '16px',
            padding: '20px 18px',
            boxShadow: '0 4px 16px rgba(7, 21, 43, 0.04)'
          }}>
            <div className="pillar-icon-box" style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #990026 0%, #68001a 100%)',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px'
            }}>
              <HeartHandshake style={{ width: '20px', height: '20px' }} />
            </div>
            <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '16px', fontWeight: '700', color: '#221C1B', margin: '0 0 6px' }}>
              {currentLang === 'hi' ? '15,000+ संतुष्ट परिवार' : '15,000+ Families'}
            </h3>
            <p style={{ fontSize: '12.5px', color: '#64748B', lineHeight: '1.6', margin: 0 }}>
              {currentLang === 'hi'
                ? 'Google पर 4.9/5 स्टार रेटिंग और 2011 से परिवारों का अटूट विश्वास।'
                : 'Rated 4.9/5 on Google Reviews • Business since 2011 • Pandit ji ka anubhav 20+ saal.'}
            </p>
          </div>

        </div>

        {/* SECTION: DUAL PHOTO CARDS */}
        <div className="about-dual-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}>
          {/* Left Ritual Showcase Image Card */}
          <div className="about-dual-card" style={{
            background: '#FFFFFF',
            border: '1.5px solid rgba(212, 166, 64, 0.35)',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 4px 16px rgba(7, 21, 43, 0.05)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ height: '170px', overflow: 'hidden', position: 'relative' }}>
              <img
                src="/images/rudrabhishek_puja.webp"
                alt="Rudrabhishek & Shiva Aradhana"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block'
                }}
              />
              <span style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                background: 'rgba(7, 21, 43, 0.85)',
                color: '#FDE68A',
                fontSize: '11px',
                fontWeight: '700',
                padding: '3px 10px',
                borderRadius: '100px',
                border: '1px solid rgba(212, 166, 64, 0.4)'
              }}>
                🔱 {currentLang === 'hi' ? 'शिव आराधना' : 'Maha Rudrabhishek'}
              </span>
            </div>
            <div className="dual-text-wrap" style={{ padding: '14px 16px' }}>
              <h4 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '15.5px', fontWeight: '700', color: '#221C1B', margin: '0 0 4px' }}>
                {currentLang === 'hi' ? 'महारुद्राभिषेक एवं शिव पूजन' : 'Maha Rudrabhishek & Hawan'}
              </h4>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: '1.5', margin: 0 }}>
                {currentLang === 'hi'
                  ? 'काशी के आचार्यों द्वारा द्वादश ज्योतिर्लिंग व नमक-चमक रुद्राष्टाध्यायी पाठ।'
                  : 'Sacred Rudri path by verified Kashi scholars for family peace and health.'}
              </p>
            </div>
          </div>

          {/* Right Ritual Showcase Image Card */}
          <div className="about-dual-card" style={{
            background: '#FFFFFF',
            border: '1.5px solid rgba(212, 166, 64, 0.35)',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 4px 16px rgba(7, 21, 43, 0.05)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ height: '170px', overflow: 'hidden', position: 'relative' }}>
              <img
                src="/images/satyanarayan_puja.webp"
                alt="Satyanarayan Katha & Puja"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block'
                }}
              />
              <span style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                background: 'rgba(7, 21, 43, 0.85)',
                color: '#FDE68A',
                fontSize: '11px',
                fontWeight: '700',
                padding: '3px 10px',
                borderRadius: '100px',
                border: '1px solid rgba(212, 166, 64, 0.4)'
              }}>
                ✨ {currentLang === 'hi' ? 'सत्यनारायण कथा' : 'Satyanarayan Katha'}
              </span>
            </div>
            <div className="dual-text-wrap" style={{ padding: '14px 16px' }}>
              <h4 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: '15.5px', fontWeight: '700', color: '#221C1B', margin: '0 0 4px' }}>
                {currentLang === 'hi' ? 'सत्यनारायण कथा एवं हवन' : 'Shree Satyanarayan Katha'}
              </h4>
              <p style={{ fontSize: '12px', color: '#64748B', lineHeight: '1.5', margin: 0 }}>
                {currentLang === 'hi'
                  ? 'संपूर्ण पंच-अध्याय सरल हिंदी व्याख्या, आरती एवं महाप्रसाद विधान।'
                  : 'Complete 5-chapter Katha recitation with authentic vidhi and hawan.'}
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION CARD */}
        <div className="about-action-card" style={{
          background: 'linear-gradient(135deg, #250910 0%, #400A15 100%)',
          border: '1.5px solid rgba(212, 166, 64, 0.45)',
          borderRadius: '20px',
          padding: '24px 28px',
          boxShadow: '0 10px 30px rgba(7, 21, 43, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '18px'
        }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: '#C59A4E', marginBottom: '6px' }}>
              {currentLang === 'hi' ? 'मुहूर्त एवं वैदिक परामर्श' : 'Shubh Muhurat & Consultation'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#FAF7F2', marginBottom: '4px' }}>
              <Mail style={{ width: '14px', height: '14px', color: '#C59A4E' }} />
              <span>Northhindipandit.hyd80@gmail.com</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'rgba(250, 247, 240, 0.75)' }}>
              <MapPin style={{ width: '13px', height: '13px', color: '#C59A4E' }} />
              <span>360, Cross Street 4, near Hanuman Mandhir, Rolling Hills, Siddiq Nagar, Gachibowli, Hyderabad, Telangana 500081</span>
            </div>
          </div>

          <div>
            <button
              onClick={handleBooking}
              style={{
                padding: '11px 24px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #C59A4E 0%, #E68A00 100%)',
                color: 'white',
                fontSize: '13.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                border: 'none',
                boxShadow: '0 4px 16px rgba(230, 138, 0, 0.35)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <Calendar style={{ width: '15px', height: '15px' }} />
              <span>{currentLang === 'hi' ? 'पूजा व परामर्श बुक करें' : 'Book a Vedic Puja'}</span>
            </button>
          </div>
        </div>

      </section>

    </div>
  );
}
