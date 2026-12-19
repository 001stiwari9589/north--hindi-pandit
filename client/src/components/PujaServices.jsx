import React, { useState, useRef } from 'react';
import { translations } from '../translations';

export default function PujaServices({ onSelectPuja, currentLang = 'en', dynamicServices = [] }) {
  const t = translations[currentLang] || translations.en;
  const [row1Idx, setRow1Idx] = useState(0);
  const [row2Idx, setRow2Idx] = useState(0);
  const touchStart1 = useRef(0);
  const touchEnd1 = useRef(0);
  const touchStart2 = useRef(0);
  const touchEnd2 = useRef(0);
  const desktopRow1Ref = useRef(null);
  const desktopRow2Ref = useRef(null);

  const scrollDesktopRow = (ref, direction) => {
    const el = ref.current;
    if (!el) return;
    const distance = direction === 'left' ? -298 : 298;
    const startX = el.scrollLeft;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const targetX = Math.max(0, Math.min(maxScroll, startX + distance));
    const change = targetX - startX;
    if (Math.abs(change) < 1) return;

    const duration = 480;
    const startTime = performance.now();
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      el.scrollLeft = startX + change * easeInOutCubic(progress);
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  };

  const defaultServices = [
    {
      title: 'Grihapravesh & Vastu Shanti Puja',
      deity: 'House Warming & Vastu Peace',
      duration: '3.5 - 4.5 Hrs',
      desc: 'Sacred house warming ceremony with Vastu Shanti, Navagraha Homa, and Hawan to sanctify your new home with divine energy, health, and prosperity.',
      icon: '🏠',
      image: '/images/grihapravesh_puja.jpg',
      objectPosition: 'center 45%'
    },
    {
      title: 'Satyanarayan Puja & Katha',
      deity: 'Lord Vishnu Katha & Blessings',
      duration: '2.0 - 2.5 Hrs',
      desc: 'Lord Vishnu katha, panchamrit snan, and prasad vidhi for family wellbeing, mental peace, milestone celebrations, and fulfillment of heartfelt wishes.',
      icon: '✨',
      image: '/images/satyanarayan_puja.jpg',
      objectPosition: 'center 45%'
    },
    {
      title: 'Maha Rudrabhishek Puja',
      deity: 'Lord Shiva Abhishek Ritual',
      duration: '2.5 - 3.0 Hrs',
      desc: 'Potent Vedic abhishek of Shivling with milk, honey, sugarcane juice, and sacred bel patra while chanting Namakam & Chamakam stotrams.',
      icon: '🔱',
      image: '/images/rudrabhishek_puja.jpg',
      objectPosition: 'center 60%'
    },
    {
      title: 'Marriage / Vivah Sanskar',
      deity: 'Vedic Wedding Rituals',
      duration: 'Full Ceremony',
      desc: 'Authentic North Indian vivah ceremony with saptapadi, kanyadaan, sindoor daan, and mangalashtak by respected senior wedding pandits.',
      icon: '💍',
      image: '/images/marriage_sanskar.jpg',
      objectPosition: 'center 50%'
    },
    {
      title: 'Ganesh Puja & Hawan',
      deity: 'Obstacle Removal & Blessings',
      duration: '1.5 - 2.0 Hrs',
      desc: 'Invoking Lord Ganesha to dissolve obstacles, bless new vehicles, academic endeavors, and bring auspicious beginnings to every venture.',
      icon: '🐘',
      image: '/images/ganesh_hawan.jpg',
      objectPosition: 'center 40%'
    },
    {
      title: 'Office & Business Opening Puja',
      deity: 'Business Wealth & Prosperity',
      duration: '2.5 - 3.0 Hrs',
      desc: 'Vastu archana, Ganapati homa, and Lakshmi puja to purify commercial spaces, attract positive footfall, and ensure prosperous business growth.',
      icon: '🏢',
      image: '/images/office_opening_puja.jpg',
      objectPosition: 'center 55%'
    },
    {
      title: 'Navagraha Shanti Puja',
      deity: 'Planetary Harmony & Dosha Shanti',
      duration: '2.5 - 3.0 Hrs',
      desc: 'Calm malefic planetary afflictions (doshas) and invoke favorable celestial blessings through specialized herb ahutis and navagraha homa.',
      icon: '🪐',
      image: '/images/navagraha_puja.jpg',
      objectPosition: 'center 50%'
    },
    {
      title: 'Maha Lakshmi & Kuber Puja',
      deity: 'Goddess Lakshmi Archana',
      duration: '2.0 - 2.5 Hrs',
      desc: 'Special Vedic archana with Shree Suktam path, lotus offerings, and Kuber mantra chanting for persistent financial abundance and business wealth.',
      icon: '🪙',
      image: '/images/lakshmi_kuber_puja.jpg',
      objectPosition: 'center 45%'
    },
    {
      title: 'Namkaran Sanskar (Baby Naming)',
      deity: 'Sacred Baby Naming Ceremony',
      duration: '1.5 - 2.0 Hrs',
      desc: 'Auspicious newborn naming ceremony with astrological nakshatra calculation, ayushya hawan, and divine blessings for a vibrant future.',
      icon: '👶',
      image: '/images/namkaran_sanskar.jpg',
      objectPosition: 'center 45%'
    },
    {
      title: 'Maha Mrityunjaya Jaap & Hawan',
      deity: 'Longevity & Health Protection',
      duration: '3.0 - 4.0 Hrs',
      desc: 'Potent Vedic chant and sacred hawan for rapid recovery from prolonged illness, negative energies, and long, healthy life protection.',
      icon: '🕉️',
      image: '/images/mrityunjaya_hawan.jpg',
      objectPosition: 'center 50%'
    },
    {
      title: 'Chandi Hawan & Durga Puja',
      deity: 'Divine Victory & Harmony',
      duration: '4.0 - 5.0 Hrs',
      desc: 'Grand Shakti yagya for overcoming complex obstacles, legal matters, family harmony, and enveloping your family in divine protection.',
      icon: '🔥',
      image: '/images/chandi_durga_puja.jpg',
      objectPosition: 'center 50%'
    },
    {
      title: 'Other Puja & Hawan',
      deity: 'Custom Family Rituals & Hawan',
      duration: 'Flexible',
      desc: 'Looking for a specific ritual? We conduct Mundan, Janeu, Shradh, Sundarkand Path, and all regional UP/Bihar/Rajasthan family anushthans.',
      icon: '🪔',
      image: '/images/sundarkand_hanuman.jpg',
      objectPosition: 'center 45%'
    }
  ];

  const apiMappedServices = Array.isArray(dynamicServices) && dynamicServices.length > 0
    ? dynamicServices
        .filter((s) => {
          const slug = String(s?.slug || '').toLowerCase();
          const title = String(s?.title || '').toLowerCase().trim();
          return slug !== 'kuchh-nhi' && slug !== 'abcd' && title !== 'abcd' && slug !== 'online-puja';
        })
        .map((s) => {
          const matchedDefault = defaultServices.find(
            (d) => d.title.toLowerCase() === String(s.title || '').toLowerCase()
          );
          return {
            title: s.title,
            slug: s.slug === 'vivah-sanskar-hindi-pandit-hyderabad' ? 'hindu-marriage-pandit-hyderabad' : s.slug,
            deity: matchedDefault?.deity || 'Vedic Ritual',
            duration: s.duration || matchedDefault?.duration || '1.5 - 3 Hrs',
            desc: s.shortDescription || '',
            icon: '🕉️',
            image: s.image || '',
            objectPosition: 'center center'
          };
        })
    : null;

  const services = apiMappedServices || t.servicesList || defaultServices;

  const handleBook = (pujaName) => {
    if (onSelectPuja) {
      onSelectPuja({ name: pujaName });
    } else {
      const hero = document.getElementById('hero');
      if (hero) hero.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const midIndex = Math.ceil(services.length / 2);
  const row1Services = services.slice(0, midIndex);
  const row2Services = services.slice(midIndex);

  const renderMobileCarouselRow = (list, activeIdx, setActiveIdx, tStartRef, tEndRef, rowKey) => {
    if (!list.length) return null;
    const len = list.length;
    const safeIdx = ((activeIdx % len) + len) % len;
    const prev = () => setActiveIdx((p) => (p - 1 + len) % len);
    const next = () => setActiveIdx((p) => (p + 1) % len);

    return (
      <div key={rowKey} className="service-mobile-carousel-wrap">
        <button type="button" className="mobile-testi-btn prev" onClick={prev} aria-label="Previous Puja">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div
          className="service-mobile-stage"
          onTouchStart={(e) => {
            tStartRef.current = e.touches[0].clientX;
            tEndRef.current = e.touches[0].clientX;
          }}
          onTouchMove={(e) => {
            tEndRef.current = e.touches[0].clientX;
          }}
          onTouchEnd={() => {
            const diffX = tStartRef.current - tEndRef.current;
            if (Math.abs(diffX) > 40) {
              if (diffX > 0) next();
              else prev();
            }
          }}
        >
          {list.map((item, idx) => {
            let diff = (idx - safeIdx + len) % len;
            if (diff > len / 2) diff -= len;

            let cardStyle = {
              transform: 'translate3d(0, 0, 0) scale(0.8)',
              opacity: 0,
              zIndex: 0,
              pointerEvents: 'none'
            };
            let onCardTap = undefined;

            if (diff === 0) {
              cardStyle = {
                transform: 'translate3d(0, 0, 0) scale(1)',
                opacity: 1,
                zIndex: 10,
                pointerEvents: 'auto',
                boxShadow: '0 12px 30px rgba(128, 0, 32, 0.14)',
                borderColor: '#D4AF37'
              };
            } else if (diff === -1) {
              cardStyle = {
                transform: 'translate3d(-90%, 0, 0) scale(0.88)',
                opacity: 0.52,
                zIndex: 4,
                pointerEvents: 'auto',
                cursor: 'pointer'
              };
              onCardTap = prev;
            } else if (diff === 1) {
              cardStyle = {
                transform: 'translate3d(90%, 0, 0) scale(0.88)',
                opacity: 0.52,
                zIndex: 4,
                pointerEvents: 'auto',
                cursor: 'pointer'
              };
              onCardTap = next;
            }

            return (
              <div
                key={`${rowKey}-${idx}`}
                className={`service-mobile-slide ${diff === 0 ? 'is-active' : ''}`}
                style={cardStyle}
                onClick={onCardTap}
              >
                {renderServiceCard(item, `${rowKey}-c-${idx}`)}
              </div>
            );
          })}
        </div>

        <button type="button" className="mobile-testi-btn next" onClick={next} aria-label="Next Puja">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    );
  };

  const renderServiceCard = (item, idx) => (
          <div key={idx} className="service-card" onClick={() => handleBook(item.title)}>
            {/* Top Duration Badge Only */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '10px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  color: 'var(--text-light)',
                  background: '#F6EFE5',
                  padding: '3px 9px',
                  borderRadius: '6px',
                  border: '1px solid rgba(212, 175, 55, 0.25)'
                }}
              >
                ⏱️ {item.duration}
              </span>
            </div>

            <div className={`service-img-placeholder ${!item.image ? 'no-img' : ''}`}>
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  style={item.objectPosition ? { objectPosition: item.objectPosition } : undefined}
                />
              ) : (
                <>
                  <span className="service-img-icon">{item.icon}</span>
                  <span className="service-img-label">{t.shastraSammatTag || '100% Shastra Sammat'}</span>
                </>
              )}
            </div>

            <h3>{item.title}</h3>
            <p>{item.desc}</p>

            {/* Internal link to dedicated SEO landing page */}
            {(() => {
              const slugMap = {
                'Grihapravesh & Vastu Shanti Puja': 'griha-pravesh-pandit-hyderabad',
                'Satyanarayan Puja & Katha': 'satyanarayan-puja-pandit-hyderabad',
                'Maha Rudrabhishek Puja': 'rudrabhishek-puja-pandit-hyderabad',
                'Marriage / Vivah Sanskar': 'hindu-marriage-pandit-hyderabad',
                'Hindu Marriage (Vivah Sanskar) Pandit in Hyderabad': 'hindu-marriage-pandit-hyderabad'
              };
              const slug = item.slug || slugMap[item.title] || item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
              return (
                <div style={{ marginBottom: '14px', marginTop: '-4px' }}>
                  <a
                    href={`/services/${slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                      window.history.pushState(null, '', `/services/${slug}`);
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }}
                    style={{
                      fontSize: '12.5px',
                      fontWeight: '700',
                      color: 'var(--gold-dark)',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.textDecoration = 'underline')}
                    onMouseOut={(e) => (e.currentTarget.style.textDecoration = 'none')}
                  >
                    <span>📜 Vidhi, Muhurat &amp; Samagri</span>
                    <span>&rarr;</span>
                  </a>
                </div>
              );
            })()}

            <button
              type="button"
              className="btn-service"
              onClick={(e) => {
                e.stopPropagation();
                handleBook(item.title);
              }}
            >
              {t.btnBookService || '📞 Book Pandit Ji'}
            </button>
          </div>
  );

  return (
    <section id="services">
      <div className="section-header center">
        <div className="section-eyebrow">
          {t.servicesEyebrow || 'Sacred Vedic Offerings'}
        </div>
        <h2 className="section-title">
          {t.servicesTitle || 'Popular Puja Services We Offer'}
        </h2>
        <p className="section-sub">
          {t.servicesSub || 'Performed with strict adherence to authentic North Indian Vedic scriptures, pure Desi cow ghee, and complete samagri.'}
        </p>
      </div>

      {/* Desktop: 2 Independent Scrollable Rows with Arrow Controls */}
      <div className="services-desktop-rows">
        {[
          { list: row1Services, ref: desktopRow1Ref, key: 'd-r1', label: 'Row 1' },
          { list: row2Services, ref: desktopRow2Ref, key: 'd-r2', label: 'Row 2' }
        ].map((row) => (
          <div key={row.key} className="services-desktop-row-wrap">
            <button
              type="button"
              className="services-desktop-arrow prev"
              onClick={() => scrollDesktopRow(row.ref, 'left')}
              aria-label={`Scroll ${row.label} Left`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <div className="services-desktop-track" ref={row.ref}>
              {row.list.map((item, idx) => renderServiceCard(item, `${row.key}-${idx}`))}
            </div>

            <button
              type="button"
              className="services-desktop-arrow next"
              onClick={() => scrollDesktopRow(row.ref, 'right')}
              aria-label={`Scroll ${row.label} Right`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Mobile: 2 Independent Center-Focused Peeking Carousels */}
      <div className="services-mobile-rows">
        {renderMobileCarouselRow(row1Services, row1Idx, setRow1Idx, touchStart1, touchEnd1, 'r1')}
        {renderMobileCarouselRow(row2Services, row2Idx, setRow2Idx, touchStart2, touchEnd2, 'r2')}
      </div>
    </section>
  );
}
