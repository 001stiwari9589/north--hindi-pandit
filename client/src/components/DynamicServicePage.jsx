import React, { useState, useEffect } from 'react';
import { Phone, MessageSquare, Clock, CheckCircle2, ArrowLeft, MapPin, Calendar } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { trackConversionAction } from '../utils/analytics';

const RELATED_SERVICES = [
  { title: 'Grihapravesh & Vastu Shanti Puja', slug: 'griha-pravesh-pandit-hyderabad' },
  { title: 'Satyanarayan Puja & Katha', slug: 'satyanarayan-puja-pandit-hyderabad' },
  { title: 'Maha Rudrabhishek Puja', slug: 'rudrabhishek-puja-pandit-hyderabad' },
  { title: 'Hindu Marriage (Vivah Sanskar)', slug: 'hindu-marriage-pandit-hyderabad' },
  { title: 'Online Puja (Video Call)', slug: 'online-puja' }
];

const SERVICE_DETAILS = {
  'satyanarayan-puja-pandit-hyderabad': {
    vidhi: [
      'Sankalp: Parivar ke naam, gotra aur manokamna ke saath Vedic Sankalp.',
      'Ganesh & Gauri Pujan: Pratham pujya Lord Ganesha aur Mata Gauri ki sthapana व aahwan.',
      'Kalash Sthapana & Navagraha Pujan: Pavitra kalash, nariyal aur nau grahon ka poojan.',
      'Shri Satyanarayan Katha (5 Adhyay): Shuddh Hindi/Sanskrit me paanchon adhyay ka paath.',
      'Hawan & Purnahuti: Ghee aur samidha se hawan (yadi shamil ho).',
      'Aarti & Prasad Vitaran: Kapoor aarti aur panchamrit / panjiri prasad.'
    ],
    panditBrings: [
      'Shri Satyanarayan Bhagwan Chitra / Pustak',
      'Kalash Sthapana Samagri (Roli, Moli, Akshat, Supari, Janeu)',
      'Dhoop, Kapoor, Agarbatti, Chandan & Kumkum',
      'Hawan Samagri & Samidha (Hawan package me)'
    ],
    familyArranges: [
      'Panjiri / Sooji ka Halwa aur 5 prakar ke fal (Prasad)',
      'Panchamrit (Doodh, Dahi, Shahad, Ghee, Shakkar) & Tulsi Patta',
      'Taaze Phool, Phoolmala aur Aam ke Patte',
      'Chowki, Peela Vastra, Aasan aur Thali / Diya'
    ]
  },
  'griha-pravesh-pandit-hyderabad': {
    vidhi: [
      'Dwar Puja & Kalash Yatra: Naye ghar ke mukhya darwaje par puja aur nariyal-kalash ke saath pravesh.',
      'Doodh Ubalna (Shubh Shagun): Naye chulhe par doodh ubal kar sukh-samriddhi ka shagun.',
      'Ganapati & Vastu Purush Pujan: Ghar ke vastu dosh nivaran hetu Vastu Mandal puja.',
      'Navagraha Shanti Pujan: Nau grahon ki anukulta aur shanti ke liye mantrochchar.',
      'Maha Hawan & Purnahuti: Shuddh desi ghee aur navagraha samidha se aahuti.',
      'Griha Parikrama, Aarti & Aashirwad: Poore ghar me pavitra jal/dhuni aur aarti.'
    ],
    panditBrings: [
      'Vastu & Navagraha Mandal Pujan Samagri',
      'Complete Hawan Samagri, Samidha, Jau, Til & Navadhanya',
      'Kalash, Roli, Moli, Sindoor, Chandan, Kapoor & Dhoop',
      'Pure Desi Cow Ghee (package ke anusaar) & Gangajal'
    ],
    familyArranges: [
      'Naya Doodh ka bartan aur 1–2 Litre taaza doodh',
      'Taaze Phool, Toran (Aam ke patte / Genda mala) & 5 prakar ke fal',
      'Puja Chowki, Peela/Laal vastra aur parivar ke liye aasan',
      'Prasad / Mithai aur nariyal (2–3)'
    ]
  },
  'rudrabhishek-puja-pandit-hyderabad': {
    vidhi: [
      'Sankalp: Parivar ke naam, gotra aur swasthya/shanti kamna ke saath Sankalp.',
      'Ganesh & Kalash Pujan: Pooja ki nirvighna sampannata ke liye aahwan.',
      'Panchamrit & Dravya Abhishek: Shivling par jal, doodh, dahi, shahad, ghee aur ganna ras se abhishek.',
      'Rudri Path (Namakam & Chamakam): Shukla Yajurveda Rudrashtadhyayi mantron ka uchcharan.',
      'Bilva Patra, Bhasma & Shringar Arpan: Bhagwan Shiv ko bilva patra, dhatura, bhasma aur pushpa arpan.',
      'Hawan (Package ke hisaab se) & Maha Aarti: Bilva/til hawan aur Shiv aarti.'
    ],
    panditBrings: [
      'Rudrashtadhyayi Pujan Samagri, Bhasma & Rudraksha',
      'Roli, Moli, Chandan, Abir, Gulal, Kapoor & Dhoop',
      'Shringi (Abhishek patra) & Gangajal',
      'Hawan Samagri & Samidha (Hawan package ke hisaab se)'
    ],
    familyArranges: [
      'Shivling (agar ghar me na ho to bata dein) aur jal ki balti/lota',
      'Taaza Doodh, Dahi, Shahad, Desi Ghee aur Ganna ras (optional)',
      'Taaze Bilva Patra, Safed Phool, Dhatura / Aak ke phool',
      'Fal, Mithai prasad aur bethne ke aasan'
    ]
  },
  'hindu-marriage-pandit-hyderabad': {
    vidhi: [
      'Ganapati, Gauri & Kalash Pujan: Vivah ki shubh shuruwat aur kuldevta aahwan.',
      'Varmala & Madhupark: Var-Vadhu dwara jaimala aur swagat vidhi.',
      'Kanyadaan & Hastamilap: Mata-pita dwara kanyadaan ka pavitra sankalp.',
      'Gathbandhan & Panigrahan: Dono parivaron ke bandhan aur Vedic mantra uchcharan.',
      'Mangal Pheras & Saptapadi (7 Vachan): Agni ko sakshi maan kar saath vachan.',
      'Sindoor Daan, Mangalsutra & Aashirwad: Vivah sampann kar varishthon se aashirwad.'
    ],
    panditBrings: [
      'Complete Vivah Hawan Samagri, Samidha & Navadhanya',
      'Sindoor, Roli, Moli, Haldi, Kumkum, Supari & Kapoor',
      'Kalash, Gathbandhan Samagri & Vedic Vivah Pustak',
      'Pavitra Gangajal & Chhote Pujan Patra'
    ],
    familyArranges: [
      'Vivah Mandap, Havan Kund, Kursiyan aur Aasan',
      'Varmala (Jaimala), Taaze Phool aur Fal-Mithai',
      'Mangalsutra, Sindoor Dibbi, Chunari aur Vivah Vastra',
      'Desi Ghee (Hawan hetu), Doodh aur Laja (Kheel)'
    ]
  },
  'ganesh-puja-hawan-pandit-hyderabad': {
    vidhi: [
      'Sankalp & Shuddhikaran: Nayi shuruwat ya karya siddhi hetu pavitra sankalp.',
      'Ganapati Aahwan & Shodashopchar Pujan: Panchamrit snan, tilak, janeu aur vastra arpan.',
      'Durva, Laal Pushpa & Modak Arpan: Bhagwan Ganesh ko 21 durva aur priya bhog arpan.',
      'Ganesh Atharvashirsha / Stotra Path: Vighna nivaran aur buddhi-vriddhi hetu paath.',
      'Ganapati Hawan & Aarti: Ghee-modak/samidha aahuti aur kapoor aarti.'
    ],
    panditBrings: [
      'Kalash, Roli, Moli, Sindoor, Chandan & Akshat',
      'Supari, Laung, Elaichi, Kapoor, Dhoop & Janeu',
      'Hawan Samagri & Samidha'
    ],
    familyArranges: [
      'Ganesh Murti / Chitra, Durva Ghaas & Laal Phool',
      'Modak / Besan Ladoo prasad aur Fal',
      'Chowki, Laal/Peela vastra, Diya aur Desi Ghee'
    ]
  },
  'office-opening-puja-pandit-hyderabad': {
    vidhi: [
      'Dwar Swastik & Shuddhikaran: Office / shop ke pravesh dwar par swastik aur kalash pujan.',
      'Ganesh & Lakshmi-Kuber Pujan: Vyapar me barkat aur dhan-samriddhi ke liye archana.',
      'Bahi-Khata / Laptop / Machine Pujan: Karyasthal ke upkaranon par tilak aur moli.',
      'Vastu Shanti & Hawan: Nakaratmak urja door karne hetu hawan.',
      'Aarti & Prasad Vitaran: Staff aur parivar ke saath aarti.'
    ],
    panditBrings: [
      'Kalash, Roli, Moli, Sindoor, Haldi, Kumkum & Akshat',
      'Pujan Supari, Kamal Gatta, Kauri & Gomti Chakra (package ke anusaar)',
      'Hawan Samagri, Samidha & Kapoor'
    ],
    familyArranges: [
      'Taaze Phool, Genda Mala (dwar toran) aur Aam ke patte',
      'Mithai / Prasad, Fal aur 2 Nariyal',
      'Chowki, Laal vastra, Diya aur Desi Ghee'
    ]
  },
  'vastu-shanti-navagraha-pandit-hyderabad': {
    vidhi: [
      'Sankalp & Ganesh Pujan: Vastu aur grah dosh nivaran hetu sankalp.',
      'Vastu Purush Mandal Pujan: Dishaon aur panchatatvon ki shanti hetu puja.',
      'Navagraha Mandal Sthapana: Sabhi 9 grahon (Surya se Ketu tak) ki alag-alag archana.',
      'Navagraha Samidha Hawan: Har grah ki vishesh samidha (Aak, Palash, Khair, Pipal aadi) se aahuti.',
      'Purnahuti, Aarti & Aashirwad: Ghar/office me shanti aur sakaratmak urja ka sanchar.'
    ],
    panditBrings: [
      'Navagraha Samidha (9 prakar ki lakdi) & Hawan Samagri',
      'Navadhanya, Kala Til, Jau, Roli, Moli & Gangajal',
      'Kalash, Supari, Chandan, Kapoor & Dhoop'
    ],
    familyArranges: [
      'Taaze Phool, 5 prakar ke fal aur prasad/mithai',
      'Desi Cow Ghee (hawan hetu) aur Doodh',
      'Chowki, Aasan, Diya aur Thali'
    ]
  },
  'maha-lakshmi-kuber-puja-pandit-hyderabad': {
    vidhi: [
      'Sankalp & Ganesh Pujan: Dhan-samriddhi aur aarthik sthira hetu sankalp.',
      'Kalash & Mahalakshmi Sthapana: Kamalasana Mata Lakshmi aur Bhagwan Kuber ki sthapana.',
      'Shree Suktam & Kanakadhara Path: Shuddh Vedic mantron se Lakshmi archana.',
      'Kuber Mantra & Kamal Gatta Hawan: Vyapar vridhi aur karj mukti kamna hetu aahuti.',
      'Aarti & Prasad Vitaran: Kapoor aarti aur kheer/mithai prasad.'
    ],
    panditBrings: [
      'Roli, Moli, Sindoor, Chandan, Kamal Gatta & Haldi',
      'Kalash Samagri, Kapoor, Dhoop & Hawan Samagri'
    ],
    familyArranges: [
      'Kamal / Gulab ke phool, Kheer ya Safed Mithai prasad',
      'Fal, Nariyal, Desi Ghee aur Diya',
      'Chowki, Laal vastra aur bethne ka aasan'
    ]
  },
  'namkaran-sanskar-pandit-hyderabad': {
    vidhi: [
      'Sankalp & Ganesh Pujan: Navjat shishu ke uttam swasthya aur dirghayu hetu sankalp.',
      'Kalash, Navagraha & Ayushya Hawan: Bachche ki raksha aur shubh bhavishya hetu hawan.',
      'Nakshatra & Naam Vichar: Janm tithi/nakshatra ke anusaar shubh naam ka uchcharan.',
      'Karna-Naam Sanskar: Pita/Pandit ji dwara bachche ke kaan me shubh naam bolna.',
      'Aarti, Tilak & Aashirwad: Parivar dwara shishu ko aashirwad aur prasad.'
    ],
    panditBrings: [
      'Kalash, Roli, Moli, Haldi, Kumkum, Supari & Gangajal',
      'Ayushya Hawan Samagri, Samidha & Kapoor'
    ],
    familyArranges: [
      'Kans/Peetal ki thali (kacche chawal bhar kar naam likhne hetu)',
      'Taaze Phool, Fal, Mithai prasad aur Desi Ghee',
      'Chowki, Aasan aur bachche ke naye vastra'
    ]
  },
  'maha-mrityunjaya-jaap-pandit-hyderabad': {
    vidhi: [
      'Sankalp: Rog mukti, dirghayu aur raksha kamna ke saath yajman sankalp.',
      'Ganesh, Kalash & Shivling Pujan: Bhagwan Shiv ka aahwan aur abhishek.',
      'Maha Mrityunjaya Mantra Jaap: Sankhya ke anusaar nishchit jaap (1,100 / 11,000 / 1.25 lakh).',
      'Dashansh Hawan (Giloy, Til & Ghee): Aarogya vardhan hetu pavitra aahuti.',
      'Purnahuti, Aarti & Aashirwad: Roga-nivarana aur parivar ki suraksha kamna.'
    ],
    panditBrings: [
      'Shiv Pujan & Jaap Mala, Bhasma, Roli, Moli & Gangajal',
      'Hawan Samagri, Samidha, Jau, Til & Kapoor'
    ],
    familyArranges: [
      'Doodh, Dahi, Shahad, Bilva Patra aur Safed Phool',
      'Desi Cow Ghee (hawan hetu), Fal aur Prasad',
      'Shivling (yadi uplabdh ho), Chowki aur Aasan'
    ]
  },
  'chandi-hawan-durga-puja-pandit-hyderabad': {
    vidhi: [
      'Sankalp, Ganesh & Kalash Sthapana: Shakti upasana hetu shuddh sankalp aur kalash sthapana.',
      'Navadurga / Devi Aahwan & Shringar: Mata Durga ko chunari, sindoor aur pushpa arpan.',
      'Durga Saptashati (Chandi Path): Shuddh uchcharan ke saath sampurna paath.',
      'Chandi Hawan & Purnahuti: Ghee, kamal gatta, kheer/panchmeva aur samidha se aahuti.',
      'Kanya Pujan (optional), Aarti & Prasad: Maa Jagdamba ki aarti aur aashirwad.'
    ],
    panditBrings: [
      'Durga Saptashati Pustak, Roli, Sindoor, Chandan & Kapoor',
      'Hawan Samagri, Samidha, Navadhanya & Gangajal'
    ],
    familyArranges: [
      'Laal Chunari, Laal Phool/Mala, Nariyal & Panchmeva',
      'Desi Cow Ghee, Halwa-Puri / Chana Prasad aur Fal',
      'Chowki, Laal vastra, Diya aur Aasan'
    ]
  },
  'online-puja': {
    vidhi: [
      'Pre-Puja Setup: Video call link (WhatsApp / Zoom / Google Meet) aur ghar ki simple samagri list share ki jaati hai.',
      'Live Sankalp: Shubh muhurat par Acharya ji aapke naam, gotra aur manokamna ke saath live sankalp karate hain.',
      'Step-by-Step Pujan & Mantra: Live guide karte hue Kalash sthapana, tilak, pushpa aur mukhya puja karayi jaati hai.',
      'Aarti & Aashirwad: Kapoor aarti, prasad arpan aur shubh aashirwad ke saath puja sampann hoti hai.'
    ],
    panditBrings: [
      'Live Video Guidance (WhatsApp Video / Zoom / Google Meet)',
      'Acharya ji dwara shuddh Vedic Sankalp & Mantra Uchcharan',
      'Booking ke baad simple WhatsApp Samagri Checklist PDF'
    ],
    familyArranges: [
      'Ghar par Kalash (lota), Nariyal, Diya (batti + ghee) aur Agarbatti',
      'Haldi, Kumkum, Chawal (Akshat), Supari aur Paan ke patte',
      'Taaze Phool, Fal, Prasad aur Stable Internet wala Phone/Laptop'
    ]
  }
};

export default function DynamicServicePage({ slug, onGoHome, onBookNow, siteSettings }) {
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setLoading(true);
    setNotFound(false);
    fetch(`/api/public/services/${encodeURIComponent(slug)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then((data) => {
        setService(data.item);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!service) return;
    document.title = service.metaTitle || `${service.title} | ${SITE_CONFIG.businessName}`;
    const setMeta = (selector, attr, val) => {
      if (!val) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('name=')) el.setAttribute('name', selector.match(/name="([^"]+)"/)[1]);
        if (selector.includes('property=')) el.setAttribute('property', selector.match(/property="([^"]+)"/)[1]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, val);
    };
    setMeta('meta[name="description"]', 'content', service.metaDescription || service.shortDescription);
    setMeta('meta[property="og:image"]', 'content', service.ogImage || service.image);

    const canonicalHref = service.canonicalUrl || `${SITE_CONFIG.siteUrl}/services/${service.slug}`;
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalHref);
  }, [service]);

  const phone = siteSettings?.primaryPhone || SITE_CONFIG.phoneDisplay;
  const waNum = (siteSettings?.whatsappNumber || SITE_CONFIG.whatsappNumber).replace(/\D/g, '');
  const isOnlinePuja = slug === 'online-puja';
  const details = SERVICE_DETAILS[slug] || null;

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-4 min-h-[80vh]">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
        <div className="h-24 bg-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (notFound || !service) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4 min-h-[70vh]">
        <h1 className="text-2xl font-bold text-[#400A15]">Service Not Found (404)</h1>
        <p className="text-slate-600 text-sm">The requested puja service could not be found.</p>
        <button
          type="button"
          onClick={onGoHome}
          className="px-5 py-2.5 rounded-xl bg-[#800020] text-white text-sm font-semibold"
        >
          ← Back to Home
        </button>
      </div>
    );
  }

  const h1Text =
    /hyderabad|online/i.test(service.title)
      ? service.title
      : `${service.title} in Hyderabad`;

  const vidhiSteps = details?.vidhi || [
    'Shubh Muhurat par Acharya ji samagri ke saath aapke ghar pahunchte hain aur puja sthan shuddh karate hain.',
    'Ganapati Pujan, Kalash Sthapana aur parivar ke gotra ke saath Vedic Sankalp karaya jaata hai.',
    'Shastra-sammat Sanskrit mantron aur Hindi arth ke saath mukhya puja / katha / abhishek sampann hota hai.',
    'Mukhya Hawan, Purnahuti, Aarti aur prasad vitaran ke saath aashirwad diya jaata hai.'
  ];

  const panditSamagri =
    details?.panditBrings ||
    (Array.isArray(service.samagriList) && service.samagriList.length > 0
      ? service.samagriList
      : ['Kalash, Roli, Moli & Akshat', 'Pure Desi Cow Ghee & Kapur', 'Vedic Hawan Samidha & Herbs']);

  const familySamagri = details?.familyArranges || [
    'Taaze Phool, Phoolmala aur Aam ke Patte',
    'Doodh, Dahi, Panchamrit aur Fal-Prasad',
    'Puja Chowki, Aasan aur Thali / Lota'
  ];

  const defaultFaqs = [
    {
      q: `${service.title} ke liye Pandit ji samagri ke saath aate hain kya?`,
      a: isOnlinePuja
        ? 'Online puja me aapko ghar par basic samagri (kalash, diya, phool, prasad) rakhni hoti hai; hum booking ke baad poori checklist bhejte hain.'
        : 'Haan, mukhya Vedic pujan aur hawan samagri Pandit ji khud laate hain. Taaze phool, fal aur prasad ghar par arrange karne hote hain.'
    },
    {
      q: `${service.title} ki booking kaise aur kitni der pehle karein?`,
      a: 'Aap +91 91830 89880 par call/WhatsApp karke ya booking form bhar kar 5 minute me callback paa sakte hain. Same-day urgent booking bhi upalabdh hai.'
    },
    {
      q: `Kya Shubh Muhurat Pandit ji khud batayenge?`,
      a: 'Ji haan, hamare varishtha Acharya aapki tithi aur nakshatra dekh kar free me Shubh Muhurat batate hain.'
    },
    {
      q: `Hyderabad aur Secunderabad ke kin areas me service milti hai?`,
      a: 'HITEC City, Gachibowli, Kondapur, Madhapur, Kukatpally, Miyapur, Jubilee Hills, Banjara Hills, Secunderabad, Manikonda, Tellapur aur poore Hyderabad me doorstep service milti hai.'
    }
  ];

  const displayFaqs =
    Array.isArray(service.faqs) && service.faqs.length >= 4
      ? service.faqs
      : [...(Array.isArray(service.faqs) ? service.faqs : []), ...defaultFaqs].slice(0, 5);

  const navigateToService = (e, targetSlug) => {
    e.preventDefault();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    window.history.pushState(null, '', `/services/${targetSlug}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div className="bg-[#FAF7F2] py-8 sm:py-12 px-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#800020] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Puja Services
        </button>

        {/* Hero / Header Card */}
        <div className="bg-white rounded-3xl border border-[#C59A4E]/30 shadow-lg overflow-hidden">
          {service.image && (
            <img
              src={service.image}
              alt={`${service.title} in Hyderabad by ${SITE_CONFIG.businessName}`}
              className="w-full h-60 sm:h-80 object-cover"
              loading="eager"
            />
          )}

          <div className="p-5 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              {service.duration && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5" /> {service.duration}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-[#800020] text-xs font-semibold">
                ★ {SITE_CONFIG.ratingLabel} ({SITE_CONFIG.reviewCount}+ Reviews)
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[#400A15]" style={{ fontFamily: 'var(--font-serif)' }}>
              {h1Text}
            </h1>

            {service.shortDescription && (
              <p className="text-base text-slate-700 leading-relaxed">{service.shortDescription}</p>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onBookNow?.(service.title)}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#D4AF37] text-[#1A0408] font-bold text-sm shadow-md hover:brightness-105 cursor-pointer"
              >
                Book Pandit Ji Now
              </button>
              <a
                href={`tel:${phone.replace(/\s+/g, '')}`}
                onClick={() =>
                  trackConversionAction({
                    eventName: 'call_click',
                    conversionType: 'phone',
                    label: `service_page_${slug}`,
                    url: `tel:${phone.replace(/\s+/g, '')}`
                  })
                }
                className="px-5 py-3 rounded-xl bg-[#800020] text-white font-semibold text-sm inline-flex items-center gap-2"
              >
                <Phone className="w-4 h-4" /> Call {phone}
              </a>
              <a
                href={`https://wa.me/${waNum}?text=${encodeURIComponent(`Namaste! I want to book ${service.title} in Hyderabad.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackConversionAction({
                    eventName: 'whatsapp_click',
                    conversionType: 'whatsapp',
                    label: `service_page_${slug}`,
                    url: `https://wa.me/${waNum}`
                  })
                }
                className="px-5 py-3 rounded-xl bg-[#25D366] text-slate-950 font-bold text-sm inline-flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Authentic Puja-Specific Vidhi Steps */}
        <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-5 sm:p-7 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-[#400A15]" style={{ fontFamily: 'var(--font-serif)' }}>
            Vedic Vidhi &amp; Puja Steps
          </h2>
          {service.fullDescription && (
            <div
              className="prose prose-sm sm:prose max-w-none text-slate-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: service.fullDescription }}
            />
          )}
          <ol className="space-y-2.5 pt-2">
            {vidhiSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                <span className="w-6 h-6 rounded-full bg-[#800020] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Authentic Two-Part Samagri List */}
        <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-5 sm:p-7 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-[#400A15]" style={{ fontFamily: 'var(--font-serif)' }}>
            Puja Samagri Breakdown
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200/70 space-y-2">
              <h3 className="text-sm font-bold text-emerald-900">
                {isOnlinePuja ? 'Acharya Ji Guidance & Mantra' : 'Hum Laate Hain (Pandit Ji)'}
              </h3>
              {panditSamagri.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/70 space-y-2">
              <h3 className="text-sm font-bold text-amber-900">Aapko Arrange Karna Hai (Ghar Par)</h3>
              {familySamagri.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Muhurat & Areas Served */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-5 shadow-sm space-y-2">
            <h2 className="text-lg font-bold text-[#400A15] flex items-center gap-2" style={{ fontFamily: 'var(--font-serif)' }}>
              <Calendar className="w-4 h-4 text-[#800020]" /> Shubh Muhurat Guidance
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Puja ka sahi fal tabhi milta hai jab wo Shubh Tithi aur Nakshatra me ho. Booking se pehle hamare Acharya se <strong>free Muhurat consultation</strong> lein: <strong>{phone}</strong>.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-5 shadow-sm space-y-2">
            <h2 className="text-lg font-bold text-[#400A15] flex items-center gap-2" style={{ fontFamily: 'var(--font-serif)' }}>
              <MapPin className="w-4 h-4 text-[#800020]" /> Areas Served
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {SITE_CONFIG.serviceAreas.slice(0, 10).map((area) => (
                <span key={area} className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#D4AF37]/30 text-slate-700 font-medium">
                  {area}
                </span>
              ))}
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-[#800020] font-semibold">
                Poora Hyderabad aur Secunderabad
              </span>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-5 sm:p-7 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-[#400A15]" style={{ fontFamily: 'var(--font-serif)' }}>
            Frequently Asked Questions
          </h2>
          {displayFaqs.map((f, idx) => (
            <div key={idx} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
              <h3 className="font-semibold text-slate-900 text-sm sm:text-base">{f.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>

        {/* Related Pujas Internal Links */}
        <div className="bg-white rounded-2xl border border-[#C59A4E]/25 p-5 sm:p-7 shadow-sm space-y-3">
          <h2 className="text-lg font-bold text-[#400A15]" style={{ fontFamily: 'var(--font-serif)' }}>
            Related Vedic Puja Services
          </h2>
          <div className="flex flex-wrap gap-2">
            {RELATED_SERVICES.filter((r) => r.slug !== slug).map((r) => (
              <a
                key={r.slug}
                href={`/services/${r.slug}`}
                onClick={(e) => navigateToService(e, r.slug)}
                className="px-3.5 py-2 rounded-xl bg-[#FAF7F2] hover:bg-amber-50 border border-[#D4AF37]/40 text-xs sm:text-sm font-semibold text-[#400A15] transition-colors"
              >
                {r.title} →
              </a>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="bg-gradient-to-r from-[#4A0B16] to-[#2A040C] rounded-2xl p-6 text-center text-white space-y-3">
          <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-serif)' }}>
            {service.title} Book Karein
          </h2>
          <p className="text-xs sm:text-sm text-amber-100/90">
            {SITE_CONFIG.experienceLine} • Call karne ke 5 minute me callback
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onBookNow?.(service.title)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#EA580C] to-[#D4AF37] text-[#1A0408] font-bold text-sm cursor-pointer"
            >
              Book Consultation Now
            </button>
            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              onClick={() =>
                trackConversionAction({
                  eventName: 'call_click',
                  conversionType: 'phone',
                  label: `service_bottom_${slug}`,
                  url: `tel:${phone.replace(/\s+/g, '')}`
                })
              }
              className="px-5 py-2.5 rounded-xl bg-white text-[#400A15] font-bold text-sm inline-flex items-center gap-1.5"
            >
              <Phone className="w-4 h-4" /> {phone}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
