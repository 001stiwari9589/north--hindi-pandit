import React, { useRef } from 'react';
import { translations } from '../translations';

export default function PujaServices({ onSelectPuja, currentLang = 'en', dynamicServices = [] }) {
  const t = translations[currentLang] || translations.en;
  const row1Ref = useRef(null);
  const row2Ref = useRef(null);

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
    ? dynamicServices.map((s) => ({
        title: s.title,
        slug: s.slug,
        deity: s.price || 'Vedic Ritual',
        duration: s.duration || '1.5 - 3 Hrs',
        desc: s.shortDescription || '',
        icon: '🕉️',
        image: s.image || '',
        objectPosition: 'center center'
      }))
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

  const scrollRow = (ref, dir) => {
    if (!ref.current) return;
    const step = Math.min(280, ref.current.clientWidth * 0.8);
    ref.current.scrollBy({ left: dir === 'left' ? -step : step, behavior: 'smooth' });
  };

  const renderServiceCard = (item, idx) => (
          <div key={idx} className="service-card" onClick={() => handleBook(item.title)}>
            {/* Top Deity & Duration Badge */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  color: 'var(--crimson-royal)',
                  background: 'var(--gold-pale)',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  border: '1px solid rgba(212, 175, 55, 0.3)'
                }}
              >
                {item.deity}
              </span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: '600',
                  color: 'var(--text-light)',
                  background: '#F6EFE5',
                  padding: '2px 7px',
                  borderRadius: '4px'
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
                'Marriage / Vivah Sanskar': 'vivah-sanskar-hindi-pandit-hyderabad'
              };
              const slug = item.slug || slugMap[item.title] || item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
              return (
                <div style={{ marginBottom: '14px', marginTop: '-4px' }}>
                  <a
                    href={`/services/${slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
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

      {/* Desktop Auto-Adjusting Grid */}
      <div className="services-grid">
        {services.map((item, idx) => renderServiceCard(item, idx))}
      </div>

      {/* Mobile: 2 Separate Independent Horizontal Rows with Left/Right Arrows */}
      <div className="services-mobile-rows">
        {[
          { list: row1Services, ref: row1Ref, key: 'r1' },
          { list: row2Services, ref: row2Ref, key: 'r2' }
        ].map((row) =>
          row.list.length > 0 ? (
            <div key={row.key} className="services-mobile-row-wrap">
              <button
                type="button"
                className="service-row-btn prev"
                onClick={() => scrollRow(row.ref, 'left')}
                aria-label="Scroll Services Left"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>

              <div className="services-mobile-track" ref={row.ref}>
                {row.list.map((item, i) => renderServiceCard(item, `${row.key}-${i}`))}
              </div>

              <button
                type="button"
                className="service-row-btn next"
                onClick={() => scrollRow(row.ref, 'right')}
                aria-label="Scroll Services Right"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          ) : null
        )}
      </div>
    </section>
  );
}
