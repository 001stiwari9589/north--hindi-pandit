/**
 * Google Tag Manager (GTM-KFNQMR4H) & Google Ads (AW-18449141883)
 * Conversion & Lead Tracking Helpers
 */

export function pushDataLayer(payload) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

export function trackFormLead({ formSource = 'hero_form', pujaType = '', pujaDate = '', cityArea = '', phoneNumber = '' } = {}) {
  const pagePath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const cleanPuja = pujaType || 'General Consultation';
  const eventData = {
    event: 'lead_form_submit',
    page_path: pagePath,
    lead_source: formSource,
    puja_type: cleanPuja,
    puja_date: pujaDate || 'Flexible',
    city_area: cityArea || 'Hyderabad',
    currency: 'INR',
    value: 1
  };
  pushDataLayer(eventData);
  pushDataLayer({ ...eventData, event: 'generate_lead' });

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    const digits = String(phoneNumber || '').replace(/\D/g, '').slice(-10);
    if (digits.length === 10) {
      window.gtag('set', 'user_data', {
        phone_number: `+91${digits}`
      });
    }
    window.gtag('event', 'conversion', {
      send_to: 'AW-18449141883/sxxCCN_o2tgdEPugnt1E',
      value: 1.0,
      currency: 'INR'
    });
    window.gtag('event', 'lead_form_submit', {
      event_category: 'Conversion',
      event_label: `${formSource} - ${cleanPuja}`,
      page_path: pagePath,
      puja_type: cleanPuja,
      value: 1,
      currency: 'INR'
    });
    window.gtag('event', 'generate_lead', {
      event_category: 'Conversion',
      event_label: `${formSource} - ${cleanPuja}`,
      value: 1,
      currency: 'INR'
    });
  }
}

export function trackConversionAction({ eventName, conversionType, label = '', url = '' }) {
  const pagePath = typeof window !== 'undefined' ? window.location.pathname : '/';
  pushDataLayer({
    event: eventName,
    page_path: pagePath,
    conversion_type: conversionType,
    click_label: label,
    click_url: url
  });

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, {
      event_category: 'Conversion',
      event_label: label || conversionType,
      page_path: pagePath,
      transport_type: 'beacon'
    });
  }
}

export function trackPageView(pagePath, pageTitle) {
  pushDataLayer({
    event: 'virtual_page_view',
    page_path: pagePath,
    page_title: pageTitle
  });
}
