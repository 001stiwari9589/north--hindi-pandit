import React from 'react';
import { translations } from '../translations';

export default function HowItWorks({ currentLang = 'en' }) {
  const t = translations[currentLang] || translations.en;

  const defaultSteps = [
    {
      num: '1',
      emoji: '📝',
      title: 'Details Bhejo / Call Karo',
      desc: 'Apna naam, phone number aur puja form me bhejein ya seedha +91 91830 89880 par call/WhatsApp karein.'
    },
    {
      num: '2',
      emoji: '📞',
      title: 'Free Consultation aur Muhurat',
      desc: '5 minute me hamare varishtha Acharya call karke Shubh Muhurat, vidhi aur dakshina ki poori jankari dete hain.'
    },
    {
      num: '3',
      emoji: '🪔',
      title: 'Pandit Ji Samagri Ke Saath Ghar Aate Hain',
      desc: 'Verified North Indian Acharya samay par poori shuddh Vedic samagri ke saath aapke ghar pahunchte hain.'
    },
    {
      num: '4',
      emoji: '🙏',
      title: 'Puja aur Aashirwad',
      desc: 'Shastra-sammat mantra uchcharan, hawan, aarti aur prasad ke saath poore parivar ko aashirwad milta hai.'
    }
  ];

  const steps = t.steps || defaultSteps;

  return (
    <section id="how">
      <div className="section-header center">
        <div className="section-eyebrow">
          {t.howEyebrow || 'Seamless & Sacred Journey'}
        </div>
        <h2 className="section-title">
          {t.howTitle || 'How to Book in 4 Simple Steps'}
        </h2>
        <p className="section-sub">
          {t.howSub || 'From shubh muhurat checking to the final aarti and prasad — we handle everything with reverence.'}
        </p>
      </div>

      <div className="steps-row">
        {steps.map((step, idx) => (
          <div key={idx} className="step-item">
            <div className="step-num">{step.num}</div>
            <div className="step-emoji">{step.emoji}</div>
            <h3>{step.title}</h3>
            <p>{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
