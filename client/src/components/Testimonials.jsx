import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { translations } from '../translations';
import googleReviewsData from '../data/googleReviews.json';

const GOOGLE_REVIEW_URL = 'https://g.page/r/CcZiQITGORd1EBM/review';

const PERMANENT_REVIEWS = Array.isArray(googleReviewsData) && googleReviewsData.length > 0 ? googleReviewsData : [];

// Combine permanent fallback with imported auto-synced JSON
const BASE_REVIEWS = (() => {
  const map = new Map();
  const list = Array.isArray(googleReviewsData) && googleReviewsData.length > 0 ? googleReviewsData : PERMANENT_REVIEWS;
  list.forEach((r) => {
    const key = (r.name || r.id).toLowerCase().trim();
    if (!map.has(key)) map.set(key, r);
  });
  return Array.from(map.values());
})();

const CACHE_KEY = 'north_pandit_google_reviews_v8';

export default function Testimonials({ currentLang = 'en' }) {
  const t = translations[currentLang] || translations.en;

  const [reviews, setReviews] = useState(() => {
    try {
      localStorage.removeItem('north_pandit_google_reviews_v4');
      localStorage.removeItem('north_pandit_google_reviews_v5');
      localStorage.removeItem('north_pandit_google_reviews_v6');
      localStorage.removeItem('north_pandit_google_reviews_v7');
      localStorage.removeItem('north_pandit_devotee_real_reviews'); // clear stale cache
      const saved = localStorage.getItem(CACHE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const map = new Map();
          [...BASE_REVIEWS, ...parsed].forEach((r) => {
            const key = (r.name || r.id).toLowerCase().trim();
            if (!map.has(key)) map.set(key, r);
          });
          return Array.from(map.values());
        }
      }
    } catch {}
    return BASE_REVIEWS;
  });

  // Live Auto-Sync: Fetch backend and Google reviews dynamically so daily reviews auto-appear
  useEffect(() => {
    let isMounted = true;

    async function loadServerReviews() {
      try {
        const res = await fetch('/api/reviews');
        if (res.ok) {
          const serverReviews = await res.json();
          if (isMounted && Array.isArray(serverReviews) && serverReviews.length > 0) {
            setReviews((prev) => {
              const prevMap = new Map();
              prev.forEach((p) => prevMap.set((p.name || p.id).toLowerCase().trim(), p));

              const map = new Map();
              [...serverReviews, ...prev].forEach((r) => {
                const key = (r.name || r.id).toLowerCase().trim();
                const existing = prevMap.get(key);
                const mergedReview = {
                  ...r,
                  photos: r.photos && r.photos.length > 0 ? r.photos : (existing && existing.photos ? existing.photos : [])
                };
                if (!map.has(key)) map.set(key, mergedReview);
              });
              const updated = Array.from(map.values());
              try {
                localStorage.setItem(CACHE_KEY, JSON.stringify(updated));
              } catch {}
              return updated;
            });
          }
        }
      } catch {}
    }

    loadServerReviews();

    // Auto-poll every 30 seconds for any new daily reviews
    const pollInterval = setInterval(loadServerReviews, 30000);

    // Refresh when user returns to tab
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadServerReviews();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isMounted = false;
      clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // ==========================================
  // DESKTOP / LAPTOP: Continuous Slow Infinite Marquee
  // (Left button scrolls LEFT, Right button scrolls RIGHT)
  // ==========================================
  const desktopTrackRef = useRef(null);
  const desktopPosRef = useRef(0);
  const isDesktopHovered = useRef(false);
  const isDesktopTransitioningRef = useRef(false);

  useEffect(() => {
    let animId;
    let lastTime = performance.now();
    // Calibrated slower speed as requested ("speed halka sa kam kar do")
    const speed = 0.026; // Peaceful, readable ~26px per second

    const animateDesktop = (now) => {
      const delta = now - lastTime;
      lastTime = now;

      if (
        window.innerWidth > 768 &&
        !isDesktopHovered.current &&
        !isDesktopTransitioningRef.current &&
        desktopTrackRef.current
      ) {
        desktopPosRef.current += speed * delta;
        const halfWidth = desktopTrackRef.current.scrollWidth / 2;
        if (halfWidth > 0 && desktopPosRef.current >= halfWidth) {
          desktopPosRef.current -= halfWidth;
        }
        desktopTrackRef.current.style.transform = `translate3d(-${desktopPosRef.current}px, 0, 0)`;
      }

      animId = requestAnimationFrame(animateDesktop);
    };

    animId = requestAnimationFrame(animateDesktop);

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [reviews]);

  // Desktop Scroll Handlers:
  // Left button -> scrolls cards to the LEFT
  // Right button -> scrolls cards to the RIGHT
  const handleDesktopScroll = (direction) => {
    if (!desktopTrackRef.current) return;
    const cardStep = 374; // Card width (350px) + gap (24px)
    const halfWidth = desktopTrackRef.current.scrollWidth / 2;
    if (halfWidth <= 0) return;

    isDesktopTransitioningRef.current = true;

    if (direction === 'left') {
      // Scroll LEFT: offset increases so cards translate left
      desktopPosRef.current += cardStep;
      if (desktopPosRef.current >= halfWidth) {
        desktopPosRef.current -= halfWidth;
      }
    } else {
      // Scroll RIGHT: offset decreases so cards translate right
      desktopPosRef.current -= cardStep;
      if (desktopPosRef.current < 0) {
        desktopPosRef.current += halfWidth;
      }
    }

    desktopTrackRef.current.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
    desktopTrackRef.current.style.transform = `translate3d(-${desktopPosRef.current}px, 0, 0)`;

    setTimeout(() => {
      if (desktopTrackRef.current) {
        desktopTrackRef.current.style.transition = 'none';
      }
      isDesktopTransitioningRef.current = false;
    }, 420);
  };

  // Curate top 5 to 6 highest-rated devotee reviews (Prefer 5-star, fallback to 4/3-star if needed)
  const activeReviews = useMemo(() => {
    if (!Array.isArray(reviews) || reviews.length === 0) return [];

    const fiveStars = [];
    const fourStars = [];
    const threeStars = [];
    const others = [];

    reviews.forEach((r) => {
      const numRating = Number(r.rating || 5);
      if (numRating >= 5) fiveStars.push(r);
      else if (numRating >= 4) fourStars.push(r);
      else if (numRating >= 3) threeStars.push(r);
      else others.push(r);
    });

    // Score function prioritizing genuine detailed text and real devotee photos
    const scoreReview = (r) => {
      let score = Number(r.rating || 5) * 100;
      if (Array.isArray(r.photos) && r.photos.length > 0) score += 50;
      if (r.text && r.text.length > 35) score += 25;
      return score;
    };

    fiveStars.sort((a, b) => scoreReview(b) - scoreReview(a));
    fourStars.sort((a, b) => scoreReview(b) - scoreReview(a));
    threeStars.sort((a, b) => scoreReview(b) - scoreReview(a));

    const combined = [...fiveStars, ...fourStars, ...threeStars, ...others];
    // Exactly 6 top reviews as requested (5 to 6 reviews)
    return combined.slice(0, 6);
  }, [reviews]);

  // Duplicate cards for desktop marquee infinite loop
  const displayReviews = [...activeReviews, ...activeReviews];

  // ==========================================
  // MOBILE: Centered 1-Card Focus with Peeking Sides
  // and Circular Infinite Next/Prev Arrow Buttons (Preserved 100%)
  // ==========================================
  const [activeMobileIndex, setActiveMobileIndex] = useState(0);
  const [selectedReviewModal, setSelectedReviewModal] = useState(null);
  const backdropTouchMoveRef = useRef(false);

  // Bulletproof background scroll lock: stops gestures without collapsing page height or resetting scroll
  useEffect(() => {
    if (!selectedReviewModal) return;

    const savedScrollY = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    let touchStartY = 0;

    const handleTouchStart = (e) => {
      if (e.touches && e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      // Multi-touch gestures (pinch zoom etc.) blocked while modal is open
      if (e.touches && e.touches.length > 1) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      // Check if the touch target is inside the modal's internal scroll container
      const scrollBody = e.target.closest('.review-modal-scroll-body');
      if (!scrollBody) {
        // Any drag on overlay backdrop, header, footer, or background -> 100% block
        if (e.cancelable) e.preventDefault();
        return;
      }

      const touchCurrentY = e.touches[0].clientY;
      const deltaY = touchCurrentY - touchStartY;
      const { scrollTop, scrollHeight, clientHeight } = scrollBody;

      // If content doesn't need scrolling, block gesture entirely
      if (scrollHeight <= clientHeight) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      // Top boundary: pulling down when at top -> block to prevent iOS rubber-band background scroll
      if (scrollTop <= 0 && deltaY > 0) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      // Bottom boundary: pushing up when at bottom -> block to prevent iOS rubber-band background scroll
      if (scrollTop + clientHeight >= scrollHeight - 1 && deltaY < 0) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      // Inside boundaries: allow smooth native scrolling inside the modal
      e.stopPropagation();
    };

    const handleWheel = (e) => {
      const scrollBody = e.target.closest('.review-modal-scroll-body');
      if (!scrollBody) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      const { scrollTop, scrollHeight, clientHeight } = scrollBody;
      if (scrollTop <= 0 && e.deltaY < 0) {
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (scrollTop + clientHeight >= scrollHeight - 1 && e.deltaY > 0) {
        if (e.cancelable) e.preventDefault();
        return;
      }
    };

    // Native non-passive listeners (critical for iOS Safari and mobile Chrome)
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('wheel', handleWheel, { passive: false });

    // Add root locking classes
    document.documentElement.classList.add('review-modal-active');
    document.body.classList.add('review-modal-active');

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('wheel', handleWheel);

      // Disable smooth scroll temporarily so no auto-scroll animation can ever occur
      const originalScrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';

      document.documentElement.classList.remove('review-modal-active');
      document.body.classList.remove('review-modal-active');

      // Instant restore if position drifted, with ZERO animation
      window.scrollTo({ top: savedScrollY, left: 0, behavior: 'instant' });

      requestAnimationFrame(() => {
        document.documentElement.style.scrollBehavior = originalScrollBehavior;
      });
    };
  }, [selectedReviewModal]);
  const isMobilePausedRef = useRef(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const handleMobileNext = () => {
    setActiveMobileIndex((prev) => (prev + 1) % activeReviews.length);
  };

  const handleMobilePrev = () => {
    setActiveMobileIndex((prev) => (prev - 1 + activeReviews.length) % activeReviews.length);
  };

  // Mobile Auto-advance every 5 seconds (pauses on touch/interaction)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isMobilePausedRef.current && window.innerWidth <= 768) {
        setActiveMobileIndex((prev) => (prev + 1) % activeReviews.length);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [activeReviews.length]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.targetTouches[0].clientX;
    isMobilePausedRef.current = true;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    const swipeDist = touchStartX.current - touchEndX.current;
    if (touchEndX.current > 0 && Math.abs(swipeDist) > 40) {
      if (swipeDist > 0) {
        handleMobileNext(); // Swiped left -> next card
      } else {
        handleMobilePrev(); // Swiped right -> prev card
      }
    }
    touchStartX.current = 0;
    touchEndX.current = 0;
    setTimeout(() => {
      isMobilePausedRef.current = false;
    }, 2500);
  };

  // Shared Card Body Content - Uniform Compact Design with Read More
  const renderCardContent = (item) => {
    const initials = (item.name || 'D')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2);

    const isLong = item.text && item.text.length > 95;
    let displayText = item.text || '';
    if (isLong) {
      // Truncate at word boundary to avoid cut-off words
      const trimmed = (item.text || '').slice(0, 90).replace(/\s+\S*$/, '');
      displayText = `${trimmed || (item.text || '').slice(0, 85)}...`;
    }

    const photoLabel = item.photos && item.photos.length > 0
      ? `📸 ${item.photos.length} ${item.photos.length === 1 ? 'Photo' : 'Photos'}`
      : '';

    return (
      <div className="testi-card-inner">
        <div className="testi-card-top">
          <div className="testi-header">
            <div className="testi-avatar" style={{ background: item.color || '#800020' }}>
              {initials}
            </div>
            <div className="testi-user-info">
              <div className="testi-name">{item.name}</div>
              <div className="testi-loc">📍 {item.loc}</div>
            </div>
          </div>

          <div className="testi-rating-row">
            <div className="stars">{'★'.repeat(item.rating || 5)}</div>
            <div className="testi-badges-wrap">
              <span className="google-verified-badge" title="Google Verified Review">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="#34A853" style={{ flexShrink: 0 }}>
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
                <span>Google Verified</span>
              </span>
              {photoLabel ? (
                <button
                  type="button"
                  className="testi-compact-photo-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedReviewModal(item);
                  }}
                  title="View verified puja photos"
                >
                  {photoLabel}
                </button>
              ) : item.badge ? (
                <span className="testi-guide-badge">
                  {item.badge}
                </span>
              ) : null}
            </div>
          </div>

          <div className="testi-text">
            "{displayText}"{' '}
            {isLong && (
              <button
                type="button"
                className="testi-read-more-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedReviewModal(item);
                }}
                aria-label="Read full review"
              >
                {currentLang === 'hi' ? 'और पढ़ें' : 'Read More'}
              </button>
            )}
          </div>
        </div>

        <div className="testi-footer-row">
          <span className="testi-puja" title={item.puja}>{item.puja}</span>
          <span className="testi-tradition-text" title={item.tradition}>{item.tradition}</span>
        </div>
      </div>
    );
  };

  return (
    <section id="testimonials" aria-label="Devotee Testimonials">
      <div className="section-header center">
        <div className="section-eyebrow">{t.reviewsEyebrow || 'Devotee Experiences'}</div>
        <h2 className="section-title">{t.reviewsTitle || '15,000+ North Indian Families Blessed'}</h2>
        <p className="section-sub">
          {t.reviewsSub || 'Real experiences from devotees celebrating sacred milestones with our certified Vedic scholars.'}
        </p>

        {/* Official Google Reviews Badge & CTA */}
        <div className="google-rating-bar">
          <div className="google-rating-pill">
            <svg className="google-logo-svg" width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.97 0 12s.45 3.83 1.25 5.42l4.03-3.15z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
            </svg>
            <span className="google-score">4.9</span>
            <span className="google-stars">★★★★★</span>
            <span className="google-label">Google Reviews</span>
          </div>

          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="google-write-review-btn"
            title="Write a Review on Google"
          >
            <span>⭐ Review Us on Google</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </div>
      </div>

      {/* ===================================================
          1. LAPTOP & DESKTOP VIEW (Screens > 768px):
          Continuous slow infinite marquee with direction-accurate buttons
          Left button scrolls LEFT, Right button scrolls RIGHT
          =================================================== */}
      <div className="testi-desktop-marquee-wrapper">
        {/* Left Controller Button (Scrolls Left) */}
        <button
          type="button"
          className="desktop-testi-btn prev"
          onClick={() => handleDesktopScroll('left')}
          aria-label="Scroll Left"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div
          className="testi-desktop-track"
          ref={desktopTrackRef}
          onMouseEnter={() => {
            isDesktopHovered.current = true;
          }}
          onMouseLeave={() => {
            isDesktopHovered.current = false;
          }}
        >
          {displayReviews.map((item, idx) => (
            <div key={`desk-${item.id}-${idx}`} className="testi-card">
              {renderCardContent(item)}
            </div>
          ))}
        </div>

        {/* Right Controller Button (Scrolls Right) */}
        <button
          type="button"
          className="desktop-testi-btn next"
          onClick={() => handleDesktopScroll('right')}
          aria-label="Scroll Right"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* ===================================================
          2. MOBILE VIEW (Screens <= 768px):
          1 Card in Center, Adjacent Peeking Left/Right Cards,
          and Circular Endless Controller Arrow Buttons
          =================================================== */}
      <div className="testi-mobile-carousel-wrapper">
        {/* Left Controller Button */}
        <button
          type="button"
          className="mobile-testi-btn prev"
          onClick={handleMobilePrev}
          aria-label="Previous Review"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Center Card Stage with Left & Right Peeks */}
        <div
          className="testi-mobile-stage"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {activeReviews.map((item, idx) => {
            // Circular relative distance calculation (-3 to +3)
            let diff = (idx - activeMobileIndex + activeReviews.length) % activeReviews.length;
            if (diff > activeReviews.length / 2) {
              diff -= activeReviews.length;
            }

            let cardClass = 'testi-mobile-card';
            let cardStyle = {};

            if (diff === 0) {
              // Exact 1 Active Center Card
              cardClass += ' is-active';
              cardStyle = {
                transform: 'translate3d(0, 0, 0) scale(1)',
                opacity: 1,
                zIndex: 10,
                pointerEvents: 'auto',
                boxShadow: '0 12px 32px rgba(128, 0, 32, 0.16)',
                borderColor: '#D4AF37'
              };
            } else if (diff === -1) {
              // Peek on Left (aadha left mein rahe)
              cardClass += ' is-peek-left';
              cardStyle = {
                transform: 'translate3d(-92%, 0, 0) scale(0.9)',
                opacity: 0.52,
                zIndex: 4,
                cursor: 'pointer'
              };
            } else if (diff === 1) {
              // Peek on Right (aadha right mein rahe)
              cardClass += ' is-peek-right';
              cardStyle = {
                transform: 'translate3d(92%, 0, 0) scale(0.9)',
                opacity: 0.52,
                zIndex: 4,
                cursor: 'pointer'
              };
            } else {
              // Hidden off-stage (ready to slide in when cycled)
              cardStyle = {
                transform: `translate3d(${diff > 0 ? '180%' : '-180%'}, 0, 0) scale(0.8)`,
                opacity: 0,
                zIndex: 0,
                pointerEvents: 'none'
              };
            }

            return (
              <div
                key={`mob-${item.id}`}
                className={cardClass}
                style={cardStyle}
                onClick={() => {
                  if (diff === 1) handleMobileNext();
                  if (diff === -1) handleMobilePrev();
                }}
              >
                {renderCardContent(item)}
              </div>
            );
          })}
        </div>

        {/* Right Controller Button */}
        <button
          type="button"
          className="mobile-testi-btn next"
          onClick={handleMobileNext}
          aria-label="Next Review"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Mobile Dot Navigation */}
      <div className="testi-mobile-dots">
        {activeReviews.map((_, idx) => (
          <button
            key={idx}
            type="button"
            className={`testi-dot ${idx === activeMobileIndex ? 'active' : ''}`}
            onClick={() => setActiveMobileIndex(idx)}
            aria-label={`Go to review ${idx + 1}`}
          />
        ))}
      </div>

      {/* Devotee Review Details Popup Modal (Rendered at Body Level via Portal to Prevent Any Stacking/Clipping) */}
      {selectedReviewModal && typeof document !== 'undefined' && createPortal(
        <div
          className="review-modal-overlay"
          onTouchStart={(e) => {
            if (e.target === e.currentTarget) {
              backdropTouchMoveRef.current = false;
            }
          }}
          onTouchMove={(e) => {
            if (e.target === e.currentTarget) {
              backdropTouchMoveRef.current = true;
            }
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              // If user was attempting to drag on background, do not close modal!
              if (!backdropTouchMoveRef.current) {
                setSelectedReviewModal(null);
              }
            }
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="review-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Pinned Header with User Info & Cross (✕) Close Button */}
            <div className="review-modal-header-row">
              <div className="review-modal-user">
                <div
                  className="testi-avatar"
                  style={{
                    background: selectedReviewModal.color || '#800020',
                    width: 44,
                    height: 44,
                    fontSize: 16
                  }}
                >
                  {(selectedReviewModal.name || 'D')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="review-modal-user-info">
                  <h3 className="review-modal-name">
                    {selectedReviewModal.name}
                  </h3>
                  <div className="review-modal-loc">
                    📍 {selectedReviewModal.loc}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="review-modal-close"
                onClick={() => setSelectedReviewModal(null)}
                aria-label="Close review details"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Body: Stars, Review Text, Verified Photos */}
            <div className="review-modal-scroll-body">
              <div className="review-modal-rating-row">
                <div className="stars" style={{ fontSize: 15 }}>
                  {'★'.repeat(selectedReviewModal.rating || 5)}
                </div>
                <div className="testi-badges-wrap">
                  <span className="google-verified-badge">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="#34A853" style={{ flexShrink: 0 }}>
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                    </svg>
                    <span>Google Verified</span>
                  </span>
                  {selectedReviewModal.badge && (
                    <span className="testi-guide-badge">{selectedReviewModal.badge}</span>
                  )}
                </div>
              </div>

              <div className="review-modal-body">
                "{selectedReviewModal.text}"
              </div>

              {selectedReviewModal.photos && selectedReviewModal.photos.length > 0 && (
                <div className="review-modal-photos-section">
                  <div className="review-modal-photos-title">
                    📸 Verified Ceremony Photos ({selectedReviewModal.photos.length}):
                  </div>
                  <div className="review-modal-photos-grid">
                    {selectedReviewModal.photos.map((img, idx) => (
                      <a
                        key={idx}
                        href={img}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Click to view full photo"
                        onClick={(e) => {
                          const imgEl = e.currentTarget.querySelector('img');
                          if (imgEl && imgEl.src && imgEl.src !== img) {
                            e.preventDefault();
                            window.open(imgEl.src, '_blank');
                          }
                        }}
                      >
                        <img
                          src={img}
                          alt={`Puja ceremony photo ${idx + 1}`}
                          className="review-modal-photo-img"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/images/satyanarayan_puja.webp';
                          }}
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Pinned Footer with Puja Details & Google Reviews Link */}
            <div className="review-modal-footer">
              <span className="testi-puja">{selectedReviewModal.puja}</span>
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="google-modal-cta"
              >
                View on Google Reviews ↗
              </a>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
