import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './HeroPropuesta.css';

const DISCIPLINES = [
  {
    id: 'arquitectura',
    num: '01',
    code: 'LÁMINA A-01 // PROYECTO ARQUITECTÓNICO',
    scale: 'ESC 1:50 · VOLUMETRÍA & LUZ',
    label: 'Arquitectura',
    shortMeta: 'Obra & Espacio',
    captionTitle: 'Arquitectura Espacial & Obra Integral',
    captionLocation: 'Residencial, Comercial & Corporativo · CDMX',
    image: '/projects/polanco_after.png',
    alt: 'Proyecto de arquitectura integral por Grupo CAB Studio en CDMX',
  },
  {
    id: 'interiores',
    num: '02',
    code: 'LÁMINA I-02 // DISEÑO DE INTERIORES',
    scale: 'ESC 1:25 · MATERIALIDAD & ATMÓSFERA',
    label: 'Diseño de Interiores',
    shortMeta: 'Atmósfera & Piedra',
    captionTitle: 'Interiorismo Contemporáneo Atemporal',
    captionLocation: 'Curaduría de Maderas, Mármol & Iluminación · CDMX',
    image: '/interiorismo_residencial.png',
    alt: 'Diseño de interiores residencial y comercial por Grupo CAB Studio',
  },
  {
    id: 'mobiliario',
    num: '03',
    code: 'LÁMINA M-03 // MUEBLES SOBRE DISEÑO',
    scale: 'ESC 1:5 · DETALLE CONSTRUCTIVO',
    label: 'Muebles sobre Diseño',
    shortMeta: 'Taller Propio CAB',
    captionTitle: 'Mobiliario de Autor & Ebanistería Fina',
    captionLocation: 'Manufactura Propia CNC y Ensamble Artesanal · CDMX',
    image: '/carpinteria_diseno.png',
    alt: 'Muebles sobre diseño y ebanistería arquitectónica por Grupo CAB Studio',
  },
];

export default function HeroPropuesta() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showReel, setShowReel] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-advance architectural plates gently unless paused or viewing video reel
  useEffect(() => {
    if (isPaused || showReel) return undefined;

    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % DISCIPLINES.length);
    }, 5500);

    return () => clearInterval(interval);
  }, [isPaused, showReel]);

  const currentPlate = DISCIPLINES[activeIdx];

  const handleSelectPlate = (idx) => {
    setShowReel(false);
    setActiveIdx(idx);
  };

  return (
    <section className="arch-hero-section">
      {/* Subtle architectural blueprint lines */}
      <div className="arch-hero-grid-bg" aria-hidden="true" />

      <div className="arch-hero-container">
        {/* Top Architectural Planimetry Bar */}
        <div className="arch-hero-topbar">
          <div className="arch-topbar-left">
            <span className="arch-status-dot" />
            <span className="arch-topbar-code">GRUPO CAB STUDIO</span>
            <span className="arch-topbar-sep">/</span>
            <span className="arch-topbar-disciplines">
              ARQUITECTURA · DISEÑO DE INTERIORES · MUEBLES SOBRE DISEÑO
            </span>
          </div>
          <div className="arch-topbar-right">
            <span>REFORMA 284, CDMX</span>
            <span className="arch-topbar-sep">—</span>
            <span className="arch-topbar-mono">[19.4326° N, 99.1332° W]</span>
          </div>
        </div>

        {/* Main Asymmetric Tectonic Split */}
        <div className="arch-hero-main">
          {/* Left Column: Editorial Architectural Positioning */}
          <div className="arch-hero-editorial">
            <div className="arch-editorial-top">
              <div className="arch-eyebrow-row">
                <span className="arch-eyebrow-line" />
                <span className="arch-eyebrow-text">ESTUDIO DE ARQUITECTURA INTEGRAL</span>
              </div>

              <h1 className="arch-hero-title">
                <span className="arch-title-solid">Arquitectura,</span>
                <span className="arch-title-italic">diseño de interiores</span>
                <span className="arch-title-solid">
                  &amp; muebles sobre diseño<span className="arch-title-dot">.</span>
                </span>
              </h1>

              <p className="arch-hero-lead">
                Concebimos y construimos espacios residenciales, comerciales y corporativos desde la
                estructura hasta el mobiliario a medida, integrando proyecto ejecutivo y manufactura
                en nuestro propio taller en Ciudad de México.
              </p>

              <div className="arch-hero-actions">
                <a href="#cta-configurator" className="arch-btn-primary">
                  <span className="arch-btn-corner tl">+</span>
                  <span className="arch-btn-corner tr">+</span>
                  <span className="arch-btn-corner bl">+</span>
                  <span className="arch-btn-corner br">+</span>
                  <span>COTIZAR PROYECTO</span>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M3 8H13M13 8L8.5 3.5M13 8L8.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>

                <Link to="/proyectos" className="arch-btn-secondary">
                  <span>EXPLORAR OBRAS</span>
                  <span className="arch-btn-code">[PORTAFOLIO]</span>
                </Link>
              </div>
            </div>

            {/* Bottom Tectonic Credentials / Specs */}
            <div className="arch-specs-bar">
              <div className="arch-spec-cell">
                <span className="arch-spec-kicker">[ALCANCE]</span>
                <strong className="arch-spec-value">Proyecto 360°</strong>
                <span className="arch-spec-note">Trazo, obra e interiorismo</span>
              </div>
              <div className="arch-spec-cell">
                <span className="arch-spec-kicker">[MANUFACTURA]</span>
                <strong className="arch-spec-value">Taller Propio</strong>
                <span className="arch-spec-note">Ebanistería &amp; CNC en CDMX</span>
              </div>
              <div className="arch-spec-cell">
                <span className="arch-spec-kicker">[TIPOLOGÍAS]</span>
                <strong className="arch-spec-value">Hogar &amp; Marca</strong>
                <span className="arch-spec-note">Residencial, retail y hospitalidad</span>
              </div>
            </div>
          </div>

          {/* Right Column: Monumental Architectural Viewport & 3-Discipline Index */}
          <div
            className="arch-hero-stage"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div className="arch-frame-sheet">
              {/* Frame Technical Header */}
              <div className="arch-frame-header">
                <div className="arch-frame-meta">
                  <span className="arch-frame-code">
                    {showReel ? 'LÁMINA V-00 // RECORRIDO DE ESTUDIO & TALLER' : currentPlate.code}
                  </span>
                  <span className="arch-frame-scale">
                    {showReel ? 'REEL 16:9 · CDMX' : currentPlate.scale}
                  </span>
                </div>

                <button
                  type="button"
                  className={`arch-reel-toggle ${showReel ? 'active' : ''}`}
                  onClick={() => setShowReel((prev) => !prev)}
                >
                  <span className="arch-reel-icon">{showReel ? '◼' : '▶'}</span>
                  <span>{showReel ? 'VER LÁMINAS' : 'REEL ESTUDIO'}</span>
                </button>
              </div>

              {/* Architectural Visual Canvas */}
              <div className="arch-frame-viewport">
                {/* CAD Crosshair Reticles */}
                <span className="arch-reticle tl" aria-hidden="true">+</span>
                <span className="arch-reticle tr" aria-hidden="true">+</span>
                <span className="arch-reticle bl" aria-hidden="true">+</span>
                <span className="arch-reticle br" aria-hidden="true">+</span>

                {/* Elevation Ruler Ticks along right edge */}
                <div className="arch-elevation-ruler" aria-hidden="true">
                  <span>+3.40</span>
                  <span>+2.20</span>
                  <span>+0.90</span>
                  <span>±0.00</span>
                </div>

                {/* Stacked Architectural Plates */}
                {DISCIPLINES.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`arch-plate-slide ${!showReel && activeIdx === idx ? 'is-active' : ''}`}
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="arch-plate-img"
                      loading={idx === 0 ? 'eager' : 'lazy'}
                    />
                  </div>
                ))}

                {/* Optional Studio Video Reel Layer */}
                {showReel && (
                  <div className="arch-plate-slide is-active arch-reel-layer">
                    <video
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="arch-plate-video"
                    >
                      <source src="/hero-video.mp4" type="video/mp4" />
                    </video>
                  </div>
                )}

                {/* Architectural Caption Overlay */}
                <div className="arch-plate-caption">
                  <div className="arch-caption-left">
                    <span className="arch-caption-index">
                      [{showReel ? 'REEL' : currentPlate.num}]
                    </span>
                    <div>
                      <p className="arch-caption-title">
                        {showReel
                          ? 'Proceso Arquitectónico, Obra & Manufactura'
                          : currentPlate.captionTitle}
                      </p>
                      <p className="arch-caption-sub">
                        {showReel
                          ? 'Del plano ejecutivo al montaje llave en mano · Grupo CAB Studio'
                          : currentPlate.captionLocation}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive 3-Pillar Architectural Tabs */}
              <div className="arch-discipline-tabs" role="tablist" aria-label="Disciplinas de Grupo CAB Studio">
                {DISCIPLINES.map((item, idx) => {
                  const isActive = !showReel && activeIdx === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`arch-discipline-tab ${isActive ? 'active' : ''}`}
                      onClick={() => handleSelectPlate(idx)}
                    >
                      <div
                        key={isActive && !isPaused ? `bar-${activeIdx}` : `idle-${idx}`}
                        className={`arch-tab-progress ${isActive ? 'active' : ''} ${isPaused ? 'paused' : ''}`}
                      />
                      <span className="arch-tab-num">{item.num}</span>
                      <span className="arch-tab-title">{item.label}</span>
                      <span className="arch-tab-meta">{item.shortMeta}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
