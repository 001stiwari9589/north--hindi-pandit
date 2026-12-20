import React from 'react';
import { translations } from '../translations';
import SunBackground from './SunBackground';

export default function FinalCTA({ currentLang = 'en' }) {
  const t = translations[currentLang] || translations.en;

  const scrollToHero = (e) => {
    e.preventDefault();
    const hero = document.getElementById('hero');
    if (hero) hero.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="cta-final" className="relative overflow-hidden">
      <SunBackground />

      <div className="section-header center relative z-10" style={{ marginBottom: '28px' }}>
        <div className="section-eyebrow" style={{ color: 'var(--gold-light)', justifyContent: 'center' }}>
          {t.ctaEyebrow || 'Invoke Divine Auspiciousness'}
        </div>
        <h2 className="section-title" style={{ color: 'white' }}>
          {t.ctaTitle || 'Bring Divine Blessings & Peace To Your Home Today'}
        </h2>
        <p className="section-sub">
          {t.ctaSub || 'Book an experienced Gurukul-trained North Indian Pandit Ji today. Pure Vedic chanting, complete samagri, and 100% devotion guaranteed.'}
        </p>
      </div>

      <div className="cta-btns relative z-10">
        <a href="tel:+919183089880" className="btn-cta-call btn-shine btn-shine-2">
          {t.btnCtaCall || '📞 Call Pandit Ji'}
        </a>
        <a
          href="https://wa.me/919183089880?text=Namaste!%20I%20want%20to%20book%20a%20North%20Indian%20Hindi%20Pandit%20for%20Puja.%20Please%20share%20details."
          target="_blank"
          rel="noopener noreferrer"
          className="btn-cta-wa btn-shine btn-shine-3"
        >
          {t.btnCtaWa || '💬 WhatsApp Consultation'}
        </a>
        <a href="#hero" onClick={scrollToHero} className="btn-cta-book btn-shine btn-shine-1">
          {t.btnCtaBook || '🙏 Check Muhurat & Book'}
        </a>
      </div>
    </section>
  );
}
