/**
 * Google Tag Manager (GTM-KFNQMR4H) & Google Ads (AW-18449141883)
 * Conversion & Lead Tracking Helpers
 */

export function pushDataLayer(payload) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

export function trackFormLead({ formSource = 'hero_form', pujaType = '', pujaDate = '', cityArea = '' } = {}) {
  const eventData = {
    event: 'generate_lead',
    lead_source: formSource,
    puja_type: pujaType || 'General Consultation',
    puja_date: pujaDate || 'Flexible',
    city_area: cityArea || 'Hyderabad',
    currency: 'INR',
    value: 1
  };
  pushDataLayer(eventData);

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', {
      event_category: 'Conversion',
      event_label: `${formSource} - ${eventData.puja_type}`,
      value: 1,
      currency: 'INR'
    });
  }
}

export function trackConversionAction({ eventName, conversionType, label = '', url = '' }) {
  pushDataLayer({
    event: eventName,
    conversion_type: conversionType,
    click_label: label,
    click_url: url
  });

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, {
      event_category: 'Conversion',
      event_label: label || conversionType,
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
