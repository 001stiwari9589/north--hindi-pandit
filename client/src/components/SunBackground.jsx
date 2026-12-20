import React from 'react';

export default function SunBackground() {
  return (
    <div className="sun-bg absolute inset-0 pointer-events-none z-0" aria-hidden="true">
      {/* 1. Sun Rays: separate wrappers for center -> breathing scale (12s) -> clockwise rotate (60s) */}
      <div className="sun-bg-rays-center">
        <div className="sun-bg-rays-scale">
          <div className="sun-bg-rays-rotate" />
        </div>
      </div>

      {/* Warm horizon glow at bottom matching maroon theme */}
      <div className="sun-bg-horizon" />

      {/* 2. Sun Glow Orb: separate wrappers for center -> sunrise translateY (10s) -> pulse scale/opacity (8s) */}
      <div className="sun-bg-orb-center">
        <div className="sun-bg-orb-rise">
          <div className="sun-bg-orb-pulse" />
        </div>
      </div>

      {/* 3. Sacred SVG Mandala: separate wrappers for center -> counter-clockwise rotate (80s) */}
      <div className="sun-bg-mandala-center">
        <div className="sun-bg-mandala-rotate">
          <svg viewBox="0 0 600 600" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g transform="translate(300, 300)">
              <circle r="275" stroke="#f5c26b" strokeWidth="1.5" strokeOpacity="0.42" />
              <circle r="238" stroke="#f5c26b" strokeWidth="1.6" strokeDasharray="10 8" strokeOpacity="0.5" />
              <circle r="196" stroke="#f5c26b" strokeWidth="1.5" strokeOpacity="0.38" />
              <circle r="154" stroke="#f5c26b" strokeWidth="1.4" strokeDasharray="6 8" strokeOpacity="0.46" />
              <circle r="112" stroke="#f5c26b" strokeWidth="1.5" strokeOpacity="0.38" />
              <circle r="68" stroke="#f5c26b" strokeWidth="1.4" strokeDasharray="5 6" strokeOpacity="0.44" />
              <line x1="-275" y1="0" x2="275" y2="0" stroke="#f5c26b" strokeWidth="1" strokeOpacity="0.28" />
              <line x1="0" y1="-275" x2="0" y2="275" stroke="#f5c26b" strokeWidth="1" strokeOpacity="0.28" />
              <line x1="-194" y1="-194" x2="194" y2="194" stroke="#f5c26b" strokeWidth="1" strokeOpacity="0.26" />
              <line x1="194" y1="-194" x2="-194" y2="194" stroke="#f5c26b" strokeWidth="1" strokeOpacity="0.26" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
