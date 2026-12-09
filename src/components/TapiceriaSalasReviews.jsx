import { useEffect, useRef, useState } from 'react';

const FEATURED_REVIEWS = [
  {
    id: 'polanco',
    author: 'Mariana & Rodrigo C.',
    zone: 'Polanco, CDMX',
    piece: 'Sala en L',
    days: '12 días',
    swatchName: 'Bouclé Marfil',
    swatchHex: '#EFE8DA',
    quoteTextile: 'Bouclé Editorial',
    quote:
      'Reforzaron el casco original, cambiaron la espuma y la tapizaron en bouclé marfil. Quedó de galería ahorrando más de la mitad.',
  },
  {
    id: 'roma',
    author: 'Alejandro V.',
    zone: 'Roma Norte, CDMX',
    piece: 'Sofá + Love Seat',
    days: '11 días',
    swatchName: 'Terciopelo Bosque',
    swatchHex: '#2E4337',
    quoteTextile: 'Terciopelo Pet-Friendly',
    quote:
      'Tenemos dos gatos y este terciopelo pet-friendly sigue intacto. Con el retensado de resortes se siente firme, silenciosa y mejor que nueva.',
  },
  {
    id: 'pedregal',
    author: 'Valeria S.',
    zone: 'Pedregal, CDMX',
    piece: 'Sofá Modular',
    days: '14 días',
    swatchName: 'Lino Arena',
    swatchHex: '#CBB99F',
    quoteTextile: 'Lino Antimanchas',
    quote:
      'Se cayó café a la semana de entregarla y resbaló en gotas con un paño húmedo. Cumplieron la fecha exacta sin cobros extra.',
  },
  {
    id: 'del-valle',
    author: 'Fernando M.',
    zone: 'Del Valle, CDMX',
    piece: 'Sofá + 2 Butacas',
    days: '13 días',
    swatchName: 'Piel Cognac',
    swatchHex: '#8C4D2D',
    quoteTextile: 'Piel / Vinil Premium',
    quote:
      'Reconstruyeron una sala heredada de madera sólida desde las bandas elásticas. Las costuras quedaron milimétricas; ya no fabrican muebles así.',
  },
  {
    id: 'condesa',
    author: 'Camila R.',
    zone: 'Condesa, CDMX',
    piece: 'Sofá 3 Plazas',
    days: '10 días',
    swatchName: 'Grafito Pet-Friendly',
    swatchHex: '#363A40',
    quoteTextile: 'Terciopelo Pet-Friendly',
    quote:
      'Mandé fotos por WhatsApp y fueron con muestrarios a mi casa. En diez días estrenamos sala con recolección y entrega sin movernos.',
  },
];

/**
 * Minimalist Apple sticky vertical-to-horizontal review gallery with zero card overlap.
 */
export default function TapiceriaSalasReviews({ onApplyTextile }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const railRef = useRef(null);
  const cardRefs = useRef([]);
  const animStateRef = useRef({ targetIdx: 0, currentIdx: 0 });
  const lastRoundedRef = useRef(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    let animId = null;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      const totalScrollable = Math.max(1, rect.height - window.innerHeight);
      const scrolled = Math.max(0, -rect.top);
      const progress = Math.max(0, Math.min(1, scrolled / totalScrollable));

      const clamped = Math.max(0, Math.min(1, (progress - 0.07) / 0.86));
      const target = clamped * (FEATURED_REVIEWS.length - 1);
      animStateRef.current.targetIdx = target;

      const rounded = Math.round(target);
      if (rounded !== lastRoundedRef.current) {
        lastRoundedRef.current = rounded;
        setActiveIdx(rounded);
      }
    };

    const tick = () => {
      const state = animStateRef.current;
      state.currentIdx += (state.targetIdx - state.currentIdx) * 0.12;

      const viewport = viewportRef.current;
      const rail = railRef.current;
      const firstCard = cardRefs.current[0];

      if (viewport && rail && firstCard) {
        const viewportWidth = viewport.clientWidth;
        const cardWidth = firstCard.offsetWidth;
        const gap = window.innerWidth <= 768 ? 20 : 40;
        const centerOffset = (viewportWidth - cardWidth) / 2;
        const translateX = centerOffset - state.currentIdx * (cardWidth + gap);

        rail.style.transform = `translate3d(${translateX.toFixed(2)}px, 0, 0)`;

        for (let i = 0; i < FEATURED_REVIEWS.length; i += 1) {
          const cardEl = cardRefs.current[i];
          if (!cardEl) continue;
          const dist = Math.min(1, Math.abs(i - state.currentIdx));
          const scale = 1 - 0.055 * dist;
          const liftY = -6 * (1 - dist);
          const opacity = 1 - 0.46 * dist;

          cardEl.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
          cardEl.style.opacity = opacity.toFixed(3);
        }
      }

      animId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    animId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  const scrollToCard = (idx) => {
    const section = sectionRef.current;
    if (!section) return;
    const bounded = Math.max(0, Math.min(FEATURED_REVIEWS.length - 1, idx));
    const totalScrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const targetP = 0.07 + (bounded / (FEATURED_REVIEWS.length - 1)) * 0.86;
    window.scrollTo({
      top: section.offsetTop + totalScrollable * targetP,
      behavior: 'smooth',
    });
  };

  const handleApplyAndScroll = (quoteTextile) => {
    onApplyTextile?.(quoteTextile);
    const target = document.getElementById('cotizar-sala');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="ts-reviews-section" ref={sectionRef} id="resenas-salas">
      <div className="ts-reviews-sticky">
        <div className="ts-container">
          <div className="ts-reviews-header">
            <span className="ts-reviews-kicker">
              4.9 ★ EN CDMX &nbsp;·&nbsp; +350 SALAS RENOVADAS
            </span>
            <h2 className="ts-reviews-title">
              Lo que dicen quienes <em>ya estrenaron</em>
              <span className="ts-gold-dot">.</span>
            </h2>
          </div>
        </div>

        <div className="ts-reviews-viewport" ref={viewportRef}>
          <div className="ts-reviews-rail" ref={railRef}>
            {FEATURED_REVIEWS.map((review, idx) => {
              const isActive = activeIdx === idx;
              return (
                <article
                  key={review.id}
                  ref={(el) => { cardRefs.current[idx] = el; }}
                  className={`ts-review-card ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    if (!isActive) scrollToCard(idx);
                  }}
                >
                  <div className="ts-review-top">
                    <span className="ts-review-stars" aria-label="5 de 5 estrellas">
                      ★★★★★
                    </span>

                    <div className="ts-review-fabric">
                      <span
                        className="ts-review-orb"
                        style={{ backgroundColor: review.swatchHex }}
                      />
                      <span>{review.swatchName}</span>
                    </div>
                  </div>

                  <blockquote className="ts-review-quote">
                    “{review.quote}”
                  </blockquote>

                  <div className="ts-review-bottom">
                    <div className="ts-review-client">
                      <strong>{review.author}</strong>
                      <span>
                        {review.zone} · {review.piece} · {review.days}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="ts-review-link"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyAndScroll(review.quoteTextile);
                      }}
                    >
                      Probar este textil ↓
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="ts-reviews-footer-nav">
          <span className="ts-reviews-counter">
            {String(activeIdx + 1).padStart(2, '0')} / {String(FEATURED_REVIEWS.length).padStart(2, '0')}
          </span>

          <div className="ts-review-dots" role="tablist" aria-label="Seleccionar reseña">
            {FEATURED_REVIEWS.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                aria-label={`Ver reseña de ${r.author}`}
                className={`ts-review-dot ${activeIdx === idx ? 'is-active' : ''}`}
                onClick={() => scrollToCard(idx)}
              />
            ))}
          </div>

          <div className="ts-reviews-arrows">
            <button
              type="button"
              className="ts-review-nav-btn"
              onClick={() => scrollToCard(Math.max(0, activeIdx - 1))}
              disabled={activeIdx === 0}
              aria-label="Reseña anterior"
            >
              ←
            </button>
            <button
              type="button"
              className="ts-review-nav-btn"
              onClick={() => scrollToCard(Math.min(FEATURED_REVIEWS.length - 1, activeIdx + 1))}
              disabled={activeIdx === FEATURED_REVIEWS.length - 1}
              aria-label="Siguiente reseña"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
