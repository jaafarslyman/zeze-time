import {
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Link } from 'wouter';
import { ArrowDown, Heart, Sparkles } from 'lucide-react';
import {
  closing,
  family,
  garden,
  heavy,
  hero,
  jar,
  promises,
  reasons,
  study,
  worth,
} from '@/lib/love-content';
import './LovePage.css';

const custom = (values: Record<string, string>) => values as CSSProperties;

/** Reveals its children once the slide has been scrolled into view. */
function Slide({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return (
    <section
      ref={setNode}
      className={`love-slide ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </section>
  );
}

function Fade({
  delay = 0,
  children,
  className = '',
}: {
  delay?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`reveal ${className}`} style={custom({ '--d': `${delay}ms` })}>
      {children}
    </div>
  );
}

const FLOATERS = [
  { type: 'heart', left: '6%', top: '14%', size: 22, duration: 13, delay: 0, opacity: 0.5 },
  { type: 'petal', left: '16%', top: '62%', size: 16, duration: 16, delay: 2, opacity: 0.45 },
  { type: 'heart', left: '26%', top: '32%', size: 14, duration: 11, delay: 4, opacity: 0.35 },
  { type: 'petal', left: '38%', top: '80%', size: 20, duration: 18, delay: 1, opacity: 0.4 },
  { type: 'heart', left: '47%', top: '8%', size: 12, duration: 15, delay: 6, opacity: 0.3 },
  { type: 'petal', left: '58%', top: '48%', size: 14, duration: 14, delay: 3, opacity: 0.38 },
  { type: 'heart', left: '68%', top: '72%', size: 18, duration: 12, delay: 5, opacity: 0.42 },
  { type: 'petal', left: '78%', top: '22%', size: 18, duration: 17, delay: 2.5, opacity: 0.4 },
  { type: 'heart', left: '88%', top: '54%', size: 16, duration: 13.5, delay: 1.5, opacity: 0.35 },
  { type: 'petal', left: '93%', top: '86%', size: 12, duration: 15.5, delay: 4.5, opacity: 0.32 },
  { type: 'heart', left: '82%', top: '6%', size: 10, duration: 19, delay: 7, opacity: 0.28 },
  { type: 'petal', left: '4%', top: '40%', size: 12, duration: 20, delay: 6, opacity: 0.3 },
] as const;

function Floaters() {
  return (
    <div className="love-floaters" aria-hidden="true">
      {FLOATERS.map((floater, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          width={floater.size}
          height={floater.size}
          className={`love-floater love-floater--${floater.type}`}
          style={custom({
            left: floater.left,
            top: floater.top,
            opacity: String(floater.opacity),
            '--dur': `${floater.duration}s`,
            '--delay': `${floater.delay}s`,
          })}
        >
          {floater.type === 'heart' ? (
            <path
              d="M12 21s-7.5-4.7-9.4-9A5.3 5.3 0 0 1 12 6.2 5.3 5.3 0 0 1 21.4 12C19.5 16.3 12 21 12 21z"
              fill="currentColor"
            />
          ) : (
            <path
              d="M12 2c4 3 7 7 7 11a7 7 0 1 1-14 0c0-4 3-8 7-11z"
              fill="currentColor"
            />
          )}
        </svg>
      ))}
    </div>
  );
}

const FLOWER_TONES = [
  { petal: '#F9B8CF', center: '#FFE7B8', leaf: '#A8D8B9' },
  { petal: '#C7B7F5', center: '#FFE7B8', leaf: '#9FD3C0' },
  { petal: '#FFD4B2', center: '#FFF0C4', leaf: '#A8D8B9' },
];

function Flower({
  index,
  delay,
  label,
  line,
}: {
  index: number;
  delay: number;
  label: string;
  line: string;
}) {
  const tone = FLOWER_TONES[index % FLOWER_TONES.length];
  return (
    <figure className="flower">
      <svg viewBox="0 0 120 190" className="flower__svg" aria-hidden="true">
        <path
          className="flower__stem"
          d="M60 184 C60 152 60 126 60 76"
          fill="none"
          stroke={tone.leaf}
          strokeWidth="4"
          strokeLinecap="round"
          style={custom({ '--d': `${delay}ms` })}
        />
        <path
          className="flower__leaf"
          d="M60 148 C44 146 32 136 28 122 C46 120 56 132 60 146 Z"
          fill={tone.leaf}
          style={custom({ '--pd': `${delay + 520}ms` })}
        />
        <path
          className="flower__leaf flower__leaf--right"
          d="M60 132 C76 130 88 120 92 106 C74 104 64 116 60 130 Z"
          fill={tone.leaf}
          style={custom({ '--pd': `${delay + 700}ms` })}
        />
        {[0, 60, 120, 180, 240, 300].map((angle, petalIndex) => (
          <g key={angle} transform={`rotate(${angle} 60 76)`}>
            <ellipse
              className="flower__petal"
              cx="60"
              cy="50"
              rx="14"
              ry="24"
              fill={tone.petal}
              style={custom({ '--pd': `${delay + 220 + petalIndex * 80}ms` })}
            />
          </g>
        ))}
        <circle
          className="flower__heart"
          cx="60"
          cy="76"
          r="11"
          fill={tone.center}
          style={custom({ '--pd': `${delay + 200}ms` })}
        />
      </svg>
      <figcaption className="flower__caption">
        <span className="flower__name">{label}</span>
        <span className="flower__line">{line}</span>
      </figcaption>
    </figure>
  );
}

function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return progress;
}

export default function LovePage() {
  const progress = useScrollProgress();
  const [openNotes, setOpenNotes] = useState<number[]>([]);
  const [drawn, setDrawn] = useState<number | null>(null);
  const [burst, setBurst] = useState(0);

  const toggleNote = (index: number) =>
    setOpenNotes((current) =>
      current.includes(index)
        ? current.filter((value) => value !== index)
        : [...current, index],
    );

  const drawNote = () => {
    const candidates = jar.notes.map((_, index) => index).filter((index) => index !== drawn);
    const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
    setDrawn(pick);
    setOpenNotes((current) => (current.includes(pick) ? current : [...current, pick]));
  };

  return (
    <div className="love-page">
      <div className="love-sky" aria-hidden="true" />
      <Floaters />
      <div className="love-progress" style={{ width: `${progress * 100}%` }} aria-hidden="true" />

      <div className="love-content">
        <Slide className="love-slide--hero">
          <div className="love-card">
            <Fade>
              <p className="love-eyebrow">
                <Sparkles size={13} aria-hidden="true" />
                {hero.eyebrow}
              </p>
            </Fade>
            <Fade delay={140}>
              <h1 className="love-hero-title serif-display">{hero.title}</h1>
            </Fade>
            <Fade delay={280}>
              <p className="love-body love-hero-body">{hero.body}</p>
            </Fade>
            <Fade delay={420}>
              <p className="love-scroll-hint">
                <ArrowDown size={15} aria-hidden="true" />
                {hero.hint}
              </p>
            </Fade>
            <Fade delay={560}>
              <div className="love-hero-heart heart-float" aria-hidden="true">
                <Heart size={46} strokeWidth={1.1} fill="rgba(249, 184, 207, .45)" />
              </div>
            </Fade>
          </div>
        </Slide>

        <Slide>
          <div className="love-card">
            <Fade>
              <p className="love-kicker">{heavy.kicker}</p>
            </Fade>
            <Fade delay={120}>
              <h2 className="love-title serif-display">{heavy.title}</h2>
            </Fade>
            <Fade delay={240}>
              <p className="love-body">{heavy.body}</p>
            </Fade>
            <Fade delay={360}>
              <ul className="love-whispers">
                {heavy.whispers.map((whisper, index) => (
                  <li key={whisper} style={custom({ '--d': `${index * 90}ms` })}>
                    {whisper}
                  </li>
                ))}
              </ul>
            </Fade>
          </div>
        </Slide>

        <Slide>
          <div className="love-card">
            <Fade>
              <p className="love-kicker">{worth.kicker}</p>
            </Fade>
            <Fade delay={120}>
              <h2 className="love-title serif-display">{worth.title}</h2>
            </Fade>
            <div className="love-worth-grid">
              {worth.cards.map((card, index) => (
                <Fade key={card.title} delay={240 + index * 130}>
                  <article className="love-soft-card">
                    <h3 className="love-card-title serif-display">{card.title}</h3>
                    <p className="love-card-body">{card.body}</p>
                  </article>
                </Fade>
              ))}
            </div>
          </div>
        </Slide>

        <Slide>
          <div className="love-card">
            <Fade>
              <p className="love-kicker">{family.kicker}</p>
            </Fade>
            <Fade delay={120}>
              <h2 className="love-title serif-display">{family.title}</h2>
            </Fade>
            <Fade delay={240}>
              <p className="love-body">{family.body}</p>
            </Fade>
            <Fade delay={380}>
              <p className="love-footnote serif-display">{family.footnote}</p>
            </Fade>
          </div>
        </Slide>

        <Slide>
          <div className="love-card">
            <Fade>
              <p className="love-kicker">{study.kicker}</p>
            </Fade>
            <Fade delay={120}>
              <h2 className="love-title serif-display">{study.title}</h2>
            </Fade>
            <Fade delay={240}>
              <p className="love-body">{study.body}</p>
            </Fade>
            <Fade delay={380}>
              <p className="love-footnote serif-display">{study.footnote}</p>
            </Fade>
          </div>
        </Slide>

        <Slide className="love-slide--garden">
          <div className="love-card">
            <Fade>
              <p className="love-kicker">{garden.kicker}</p>
            </Fade>
            <Fade delay={120}>
              <h2 className="love-title serif-display">{garden.title}</h2>
            </Fade>
            <Fade delay={240}>
              <p className="love-body">{garden.body}</p>
            </Fade>
            <div className="love-garden">
              {garden.flowers.map((flower, index) => (
                <Flower
                  key={flower.name}
                  index={index}
                  delay={320 + index * 220}
                  label={flower.name}
                  line={flower.line}
                />
              ))}
            </div>
            <div className="love-garden-ground" aria-hidden="true" />
          </div>
        </Slide>

        <Slide>
          <div className="love-card">
            <Fade>
              <p className="love-kicker">{reasons.kicker}</p>
            </Fade>
            <Fade delay={120}>
              <h2 className="love-title serif-display">{reasons.title}</h2>
            </Fade>
            <ol className="love-reasons">
              {reasons.items.map((item, index) => (
                <li
                  key={item}
                  className="reveal"
                  style={custom({ '--d': `${200 + index * 90}ms` })}
                >
                  <span className="love-reason-number">{index + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </Slide>

        <Slide>
          <div className="love-card">
            <Fade>
              <p className="love-kicker">{jar.kicker}</p>
            </Fade>
            <Fade delay={120}>
              <h2 className="love-title serif-display">{jar.title}</h2>
            </Fade>
            <Fade delay={240}>
              <p className="love-body">{jar.body}</p>
            </Fade>
            <div className="love-jar">
              {jar.notes.map((note, index) => {
                const isOpen = openNotes.includes(index);
                return (
                  <Fade key={note} delay={320 + index * 70}>
                    <button
                      type="button"
                      onClick={() => toggleNote(index)}
                      aria-expanded={isOpen}
                      className={`love-jar-note ${isOpen ? 'is-open' : ''}`}
                    >
                      {isOpen ? (
                        <span className="love-jar-text">{note}</span>
                      ) : (
                        <span className="love-jar-closed">
                          <Heart size={15} aria-hidden="true" />
                          {jar.hint}
                        </span>
                      )}
                    </button>
                  </Fade>
                );
              })}
            </div>
            <Fade delay={900}>
              <button type="button" onClick={drawNote} className="love-draw">
                <Sparkles size={14} aria-hidden="true" />
                {jar.drawLabel}
              </button>
            </Fade>
            {drawn !== null && (
              <p className="love-drawn" role="status">
                {jar.notes[drawn]}
              </p>
            )}
          </div>
        </Slide>

        <Slide>
          <div className="love-card">
            <Fade>
              <p className="love-kicker">{promises.kicker}</p>
            </Fade>
            <Fade delay={120}>
              <h2 className="love-title serif-display">{promises.title}</h2>
            </Fade>
            <ul className="love-promises">
              {promises.items.map((item, index) => (
                <li
                  key={item}
                  className="reveal"
                  style={custom({ '--d': `${220 + index * 120}ms` })}
                >
                  <Heart size={13} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Fade delay={760}>
              <p className="love-body">{promises.body}</p>
            </Fade>
          </div>
        </Slide>

        <Slide className="love-slide--closing">
          <div className="love-card">
            <Fade>
              <h2 className="love-closing-title serif-display">{closing.title}</h2>
            </Fade>
            <Fade delay={160}>
              <p className="love-body">{closing.body}</p>
            </Fade>
            <Fade delay={320}>
              <button
                type="button"
                onClick={() => setBurst((value) => value + 1)}
                className="love-heart-button heart-float"
                aria-label={closing.tapHint}
              >
                <Heart size={54} strokeWidth={1.2} fill="rgba(249, 184, 207, .7)" />
                {burst > 0 && (
                  <span className="love-burst" key={burst} aria-hidden="true">
                    {Array.from({ length: 12 }).map((_, index) => (
                      <Heart
                        key={index}
                        size={14 + (index % 4) * 5}
                        className="love-burst-heart"
                        style={custom({
                          '--bx': `${(index - 6) * 22}px`,
                          '--bd': `${index * 60}ms`,
                        })}
                      />
                    ))}
                  </span>
                )}
              </button>
            </Fade>
            <Fade delay={420}>
              <p className="love-tap-hint">{closing.tapHint}</p>
            </Fade>
            <Fade delay={520}>
              <p className="love-signoff serif-display">{closing.signoff}</p>
            </Fade>
            <Fade delay={620}>
              <Link href="/" className="love-back">
                {closing.backLabel}
              </Link>
            </Fade>
          </div>
        </Slide>
      </div>
    </div>
  );
}
