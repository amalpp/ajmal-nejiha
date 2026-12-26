"use client";

import { useEffect, useRef, useState } from "react";

const FALLING_HEARTS = Array.from({ length: 14 }, (_, i) => ({
  left: `${5 + i * 7}%`,
  dur: `${8 + (i % 5) * 2}s`,
  delay: `${(i * 0.8) % 6}s`,
}));

// Continuous floating love symbols across the invitation page
const AMBIENT_HEARTS = Array.from({ length: 14 }, (_, i) => ({
  left: `${4 + i * 6.8}%`,
  dur: `${11 + (i % 5) * 2.4}s`,
  delay: `${(i * 1.1) % 9}s`,
  sway: `${i % 2 === 0 ? 22 : -22}px`,
  size: `${13 + (i % 3) * 5}px`,
  symbol: i % 2 === 0 ? "♥" : "♡",
  color:
    i % 4 === 0
      ? "rgba(180, 40, 62, 0.55)"
      : i % 4 === 1
      ? "rgba(212, 130, 140, 0.55)"
      : i % 4 === 2
      ? "rgba(212, 175, 106, 0.6)"
      : "rgba(81, 20, 25, 0.4)",
  maxOp: i % 3 === 0 ? 0.6 : 0.45,
}));

// January 2027 starts on Friday (Mon=0 ... Fri=4)
const JAN_2027_BLANKS = [0, 1, 2, 3];
const JAN_2027_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const WEEK_DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const BURST_COLORS = [
  "#e91e63", // Rose pink
  "#ff9800", // Warm orange
  "#9c27b0", // Violet
  "#03a9f4", // Sky blue
  "#f44336", // Crimson
  "#ffca28", // Golden yellow
  "#ec407a", // Blush
  "#26c6da", // Aqua
];

type BurstItem = {
  id: number;
  kind: "butterfly" | "heart";
  x: number;
  y: number;
  dx: number;
  dy: number;
  scale: number;
  rot: number;
  rotEnd: number;
  dur: number;
  color: string;
};

export default function Home() {
  const [coverStage, setCoverStage] = useState<"closed" | "opening" | "done">(
    "closed"
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [burstItems, setBurstItems] = useState<BurstItem[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoScrollRef = useRef<number | null>(null);
  const nextIdRef = useRef(0);

  const opened = coverStage === "done";

  // Spawn 5 to 10 multicolor fluttering butterflies + love hearts (or custom count on Open)
  const spawnBurst = (
    clientX: number,
    clientY: number,
    forcedCount?: number
  ) => {
    const count = forcedCount ?? Math.floor(Math.random() * 6) + 5; // 5 to 10 items
    const batch: BurstItem[] = [];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const dist = 70 + Math.random() * 145;
      batch.push({
        id: nextIdRef.current++,
        kind: i % 3 === 0 ? "heart" : "butterfly",
        x: clientX,
        y: clientY,
        dx: Math.round(Math.cos(angle) * dist),
        dy: Math.round(Math.sin(angle) * dist - 45 - Math.random() * 55),
        scale: Number((0.75 + Math.random() * 0.55).toFixed(2)),
        rot: Math.round((Math.random() - 0.5) * 35),
        rotEnd: Math.round((Math.random() - 0.5) * 65),
        dur: Number((1.5 + Math.random() * 0.9).toFixed(2)),
        color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
      });
    }

    const idsToRemove = new Set(batch.map((b) => b.id));
    setBurstItems((prev) => [...prev, ...batch]);

    window.setTimeout(() => {
      setBurstItems((prev) => prev.filter((b) => !idsToRemove.has(b.id)));
    }, 2600);
  };

  // Smooth auto-scroll downward after opening; stops on user interaction
  useEffect(() => {
    if (!opened) return;

    let cancelled = false;
    const stopAutoScroll = () => {
      cancelled = true;
      if (autoScrollRef.current !== null) {
        cancelAnimationFrame(autoScrollRef.current);
        autoScrollRef.current = null;
      }
    };

    const startTimer = window.setTimeout(() => {
      const step = () => {
        if (cancelled) return;
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        if (window.scrollY >= maxScroll - 2) {
          stopAutoScroll();
          return;
        }
        window.scrollBy(0, 0.75);
        autoScrollRef.current = requestAnimationFrame(step);
      };
      autoScrollRef.current = requestAnimationFrame(step);
    }, 1500);

    window.addEventListener("wheel", stopAutoScroll, { passive: true });
    window.addEventListener("touchstart", stopAutoScroll, { passive: true });
    window.addEventListener("pointerdown", stopAutoScroll, { passive: true });
    window.addEventListener("keydown", stopAutoScroll);

    return () => {
      window.clearTimeout(startTimer);
      stopAutoScroll();
      window.removeEventListener("wheel", stopAutoScroll);
      window.removeEventListener("touchstart", stopAutoScroll);
      window.removeEventListener("pointerdown", stopAutoScroll);
      window.removeEventListener("keydown", stopAutoScroll);
    };
  }, [opened]);

  const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (coverStage !== "closed") return;

    const rect = e.currentTarget.getBoundingClientRect();
    // Spawn a full burst of 18 hearts & butterflies right from the Open button
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
    setCoverStage("opening");

    if (audioRef.current) {
      audioRef.current.volume = 0.65;
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }

    // Wait until the cover card finishes flying up and hearts finish bursting
    window.setTimeout(() => {
      setCoverStage("done");
    }, 1250);
  };

  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/wedding-music.mp3"
        loop
        preload="auto"
      />

      {/* ========== FULL-TIME FLOATING LOVE SYMBOLS ========== */}
      {opened && (
        <div className="ambient-hearts-layer" aria-hidden="true">
          {AMBIENT_HEARTS.map((h, i) => (
            <span
              key={i}
              className="ambient-heart"
              style={
                {
                  left: h.left,
                  fontSize: h.size,
                  color: h.color,
                  "--dur": h.dur,
                  "--delay": h.delay,
                  "--sway": h.sway,
                  "--max-op": h.maxOp,
                } as React.CSSProperties
              }
            >
              {h.symbol}
            </span>
          ))}
        </div>
      )}

      {/* ========== MULTICOLOR BUTTERFLY & LOVE HEART BURST LAYER ========== */}
      <div className="burst-layer" aria-hidden="true">
        {burstItems.map((b) => (
          <span
            key={b.id}
            className="burst-item"
            style={
              {
                left: `${b.x}px`,
                top: `${b.y}px`,
                "--dx": `${b.dx}px`,
                "--dy": `${b.dy}px`,
                "--scale": b.scale,
                "--rot": `${b.rot}deg`,
                "--rot-end": `${b.rotEnd}deg`,
                "--dur": `${b.dur}s`,
              } as React.CSSProperties
            }
          >
            {b.kind === "heart" ? (
              <span className="heart-burst" style={{ color: b.color }}>
                ♥
              </span>
            ) : (
              <svg viewBox="0 0 28 24" className="butterfly-svg">
                <g className="wing-l" fill={b.color}>
                  <path d="M14 12 C9 2, 1 4, 2 11 C3 15, 9 15, 14 13 Z" />
                  <path d="M14 13 C8 14, 4 19, 8 22 C11 23, 13 18, 14 14 Z" />
                </g>
                <g className="wing-r" fill={b.color}>
                  <path d="M14 12 C19 2, 27 4, 26 11 C25 15, 19 15, 14 13 Z" />
                  <path d="M14 13 C20 14, 24 19, 20 22 C17 23, 15 18, 14 14 Z" />
                </g>
                <ellipse cx="14" cy="13" rx="1.1" ry="5" fill="#3a1a1f" />
              </svg>
            )}
          </span>
        ))}
      </div>

      {/* ========== OPENING COVER CARD ========== */}
      <div
        className={`cover-overlay ${
          coverStage === "opening"
            ? "opening"
            : coverStage === "done"
            ? "closed"
            : ""
        }`}
      >
        <div className="falling-layer" aria-hidden="true">
          {FALLING_HEARTS.map((h, i) => (
            <span
              key={i}
              className="falling-heart"
              style={
                {
                  left: h.left,
                  "--dur": h.dur,
                  "--delay": h.delay,
                } as React.CSSProperties
              }
            >
              ♥
            </span>
          ))}
        </div>

        <div className="cover-card">
          <img
            src="/images/theme/flower2-decoration.webp"
            alt=""
            aria-hidden="true"
            className="cover-flower-left"
          />
          <img
            src="/images/theme/flower2-decoration.webp"
            alt=""
            aria-hidden="true"
            className="cover-flower-right"
          />

          <div className="cover-badge" aria-hidden="true">
            ♥
          </div>
          <h1 className="cover-names">
            Ajmal
            <span className="cover-amp">&amp;</span>
            Nejiha
          </h1>
          <p className="cover-date">January 10, 2027</p>
          <button
            type="button"
            className={`cover-open-btn ${
              coverStage === "opening" ? "clicked" : ""
            }`}
            onClick={handleOpen}
          >
            Open
          </button>
        </div>
      </div>

      {/* Floating Audio Equalizer Button */}
      {opened && (
        <button
          type="button"
          className={`audio-fab ${isPlaying ? "playing" : ""}`}
          onClick={toggleAudio}
          aria-label={isPlaying ? "Pause music" : "Play music"}
        >
          <span className="eq-bar" />
          <span className="eq-bar" />
          <span className="eq-bar" />
        </button>
      )}

      {/* ========== MAIN INVITATION ========== */}
      {opened && (
        <div
          className="min-h-screen w-full bg-white cursor-pointer"
          onPointerDown={(e) => spawnBurst(e.clientX, e.clientY)}
        >
          <main className="min-h-screen w-full">
            <div className="flex w-full justify-center overflow-x-clip bg-white">
              <div
                className="relative w-full max-w-[480px] md:max-w-[900px] md:mx-auto overflow-hidden md:border md:border-[#51141922] isolate flex flex-col gap-12 md:gap-16 pb-20"
                style={{
                  backgroundColor: "rgb(255, 247, 235)",
                  color: "rgb(81, 20, 25)",
                }}
              >
                {/* Paper texture overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0"
                  style={{
                    backgroundImage: 'url("/images/theme/paper.webp")',
                    backgroundSize: "100% auto",
                    backgroundPosition: "center top",
                    mixBlendMode: "multiply",
                    opacity: 0.5,
                  }}
                />

                {/* ========== 1. HEADER & ENVELOPE HERO (CASTLE #1) ========== */}
                <header className="relative z-10 flex flex-col items-center overflow-x-clip px-8 pt-16 pb-8 text-center">
                  <img
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute max-w-none object-contain opacity-[0.1] left-1/2 top-[24%] w-[170%] -translate-x-1/2"
                    src="/images/theme/castle-background.webp"
                  />

                  <p
                    className="relative z-10 whitespace-pre-line text-[15px] uppercase md:text-[18px]"
                    style={{
                      fontFamily: '"Cormorant Garamond", "Amiri", serif',
                      color: "rgb(89, 3, 16)",
                      fontWeight: 600,
                    }}
                  >
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيم
                  </p>

                  {/* Envelope Hero */}
                  <div className="relative z-10 mt-24 w-[82%] max-w-[330px] md:mt-28 md:max-w-[420px]">
                    <div className="relative aspect-[333/384]">
                      <img
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10 w-full max-w-none"
                        src="/images/theme/envelope-background.webp"
                      />

                      <div
                        className="absolute left-[33%] top-[-2%] z-20 w-[64%]"
                        style={{
                          animation: "6.5s ease-in-out 0.4s infinite drFloat",
                          willChange: "transform",
                        }}
                      >
                        <div className="aspect-[221/309] rotate-[12deg] border-[7px] border-white bg-white shadow-[2px_2px_4px_rgba(0,0,0,0.25)]">
                          <img
                            alt="Ajmal and Nejiha"
                            className="h-full w-full object-cover"
                            src="/images/couple-blue.jpeg"
                          />
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute block -left-[2%] -top-[12%] z-[25] w-[42%]"
                      >
                        <span
                          className="block"
                          style={{
                            animation: "5s ease-in-out 0s infinite drFloat",
                            willChange: "transform",
                          }}
                        >
                          <img
                            alt=""
                            className="block w-full max-w-none object-contain drop-shadow-[3px_4px_3px_rgba(0,0,0,0.3)] rotate-[-17deg]"
                            src="/images/theme/flower2-decoration.webp"
                          />
                        </span>
                      </span>

                      <img
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 z-30 w-full max-w-none"
                        src="/images/theme/envelope-cover.webp"
                      />
                    </div>
                  </div>

                  {/* Hero Couple Names */}
                  <div className="relative z-10 mt-20 flex flex-col items-center gap-[24px] md:mt-24">
                    <p
                      className="text-[clamp(38px,11vw,46px)] leading-none md:text-[58px]"
                      style={{
                        fontFamily: '"Viaoda Libre", "The Nautigal", cursive',
                        color: "rgb(81, 20, 25)",
                      }}
                    >
                      Ajmal
                    </p>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[37%] -translate-y-1/2 text-[92px] leading-none md:text-[120px]"
                      style={{
                        fontFamily: '"The Nautigal", cursive',
                        color: "rgba(81, 20, 25, 0.15)",
                      }}
                    >
                      &amp;
                    </span>
                    <p
                      className="text-[clamp(38px,11vw,46px)] leading-none md:text-[58px]"
                      style={{
                        fontFamily: '"Viaoda Libre", "The Nautigal", cursive',
                        color: "rgb(81, 20, 25)",
                      }}
                    >
                      Nejiha
                    </p>
                  </div>
                </header>

                {/* ========== 2. BURGUNDY PARENTS & COUPLE CARD ========== */}
                <section className="relative z-10 mx-auto w-[88%] max-w-[420px] md:max-w-[560px]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute block -right-[22%] bottom-[28%] z-20 w-[40%]"
                    style={{ willChange: "transform" }}
                  >
                    <span
                      className="block"
                      style={{
                        animation: "5.5s ease-in-out 0.6s infinite drFloat",
                        willChange: "transform",
                      }}
                    >
                      <img
                        alt=""
                        className="block w-full max-w-none object-contain drop-shadow-[3px_4px_3px_rgba(0,0,0,0.3)]"
                        src="/images/theme/flower2-decoration.webp"
                      />
                    </span>
                  </span>

                  <div className="relative overflow-hidden rounded-[13px] px-6 py-12 md:px-10 md:py-14 text-center shadow-[4px_4px_10px_rgba(0,0,0,0.25)]">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[13px]"
                      style={{ backgroundColor: "rgb(81, 20, 25)" }}
                    />
                    <img
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 size-full max-w-none object-cover mix-blend-multiply opacity-40 rounded-[13px]"
                      src="/images/theme/paper.webp"
                    />

                    <div className="relative z-10 flex flex-col items-center gap-8 md:gap-9">
                      <h2
                        className="uppercase text-center relative z-10 leading-relaxed"
                        style={{
                          color: "rgb(236, 228, 216)",
                          fontFamily: '"Times New Roman", serif',
                          fontWeight: 700,
                          letterSpacing: "0.04em",
                        }}
                      >
                        <span className="text-[18px] md:text-[20px]">
                          We are delighted to invite you to the wedding ceremony
                          of our son
                        </span>
                      </h2>

                      <div
                        className="relative grid grid-cols-[1fr_auto_1fr] justify-center gap-x-6 md:gap-x-10 gap-y-2 text-center py-2"
                        style={{
                          color: "rgb(236, 228, 216)",
                          fontFamily: 'Baskerville, "Times New Roman", serif',
                        }}
                      >
                        <div className="flex flex-col items-center min-w-0 gap-1">
                          <span
                            className="text-[12px]"
                            style={{ color: "rgba(236, 228, 216, 0.7)" }}
                          >
                            MR. &amp; MRS.
                          </span>
                          <span className="text-[13px] md:text-[14px] font-semibold">
                            MOYDEEN KP
                          </span>
                          <span className="text-[13px] md:text-[14px] font-semibold">
                            ROULATH M
                          </span>
                          <div
                            className="mt-1.5 text-[10px] leading-snug"
                            style={{ color: "rgba(236, 228, 216, 0.7)" }}
                          >
                            PERUVALATHUPARAMBA,
                            <br />
                            IRIKKUR
                          </div>
                        </div>

                        <div
                          className="h-[58px] w-[1px] shrink-0 self-center"
                          style={{
                            backgroundColor: "rgba(236, 228, 216, 0.4)",
                          }}
                        />

                        <div className="flex flex-col items-center min-w-0 gap-1">
                          <span
                            className="text-[12px]"
                            style={{ color: "rgba(236, 228, 216, 0.7)" }}
                          >
                            MR. &amp; MRS.
                          </span>
                          <span className="text-[13px] md:text-[14px] font-semibold">
                            NIYAS P
                          </span>
                          <span className="text-[13px] md:text-[14px] font-semibold">
                            JASMINE B
                          </span>
                          <div
                            className="mt-1.5 text-[10px] leading-snug"
                            style={{ color: "rgba(236, 228, 216, 0.7)" }}
                          >
                            PERUVALATHUPARAMBA,
                            <br />
                            IRIKKUR
                          </div>
                        </div>
                      </div>

                      <div className="flex w-full min-w-0 flex-col items-center text-center gap-3 md:gap-4 py-2">
                        <h3
                          className="w-[80%] min-h-[58px] flex items-center justify-center leading-none whitespace-nowrap"
                          style={{
                            fontSize: "46px",
                            fontFamily:
                              '"Viaoda Libre", "The Nautigal", cursive',
                            color: "rgb(236, 228, 216)",
                          }}
                        >
                          Ajmal
                        </h3>
                        <div
                          className="text-[10px] uppercase"
                          style={{
                            color: "rgba(236, 228, 216, 0.7)",
                            fontFamily: "Uchen, Baskerville, serif",
                            letterSpacing: "0.14em",
                          }}
                        >
                          GROOM
                        </div>
                        <div
                          className="text-[35px] my-1"
                          style={{
                            color: "rgb(236, 228, 216)",
                            fontFamily: '"Ms Madi", cursive',
                          }}
                        >
                          &amp;
                        </div>
                        <h3
                          className="w-[80%] min-h-[58px] flex items-center justify-center leading-none whitespace-nowrap"
                          style={{
                            fontSize: "46px",
                            fontFamily:
                              '"Viaoda Libre", "The Nautigal", cursive',
                            color: "rgb(236, 228, 216)",
                          }}
                        >
                          Nejiha
                        </h3>
                        <div
                          className="text-[10px] uppercase"
                          style={{
                            color: "rgba(236, 228, 216, 0.7)",
                            fontFamily: "Uchen, Baskerville, serif",
                            letterSpacing: "0.14em",
                          }}
                        >
                          BRIDE
                        </div>
                      </div>

                      <div
                        className="relative flex flex-col items-center gap-4 text-center pt-2"
                        style={{
                          fontFamily: 'Baskerville, "Times New Roman", serif',
                        }}
                      >
                        <div
                          className="text-[15px] md:text-[18px]"
                          style={{ color: "rgba(236, 228, 216, 0.75)" }}
                        >
                          NIKKAH CEREMONY AT FAROOQUE MASJID
                        </div>
                        <div
                          className="flex w-full max-w-[210px] items-center justify-between text-[13px] md:text-[15px] uppercase gap-x-3"
                          style={{ color: "rgba(236, 228, 216, 0.75)" }}
                        >
                          <span>AT 15:30</span>
                          <span>SUNDAY</span>
                        </div>
                        <div
                          className="flex items-center justify-center gap-5 mt-1"
                          style={{ color: "rgb(236, 228, 216)" }}
                        >
                          <span
                            className="text-[40px] md:text-[46px] leading-none"
                            style={{ fontFamily: '"Times New Roman", serif' }}
                          >
                            10
                          </span>
                          <div
                            className="h-[46px] w-px"
                            style={{
                              backgroundColor: "rgba(236, 228, 216, 0.45)",
                            }}
                          />
                          <div className="flex flex-col items-start justify-center gap-1 text-left">
                            <span className="text-[14px] md:text-[18px] uppercase">
                              JANUARY
                            </span>
                            <span className="text-[14px] md:text-[18px] uppercase">
                              2027
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* ========== 3. PHOTO GALLERY (CASTLE #2) ========== */}
                <div className="relative z-10 overflow-x-clip">
                  <img
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute max-w-none object-contain opacity-[0.1] left-1/2 top-[-6%] w-[150%] -translate-x-1/2"
                    src="/images/theme/castle-background.webp"
                  />
                  <div className="relative z-10 flex flex-col items-center px-6 py-10 md:py-12">
                    <h2
                      className="uppercase text-center relative z-10"
                      style={{
                        color: "rgb(81, 20, 25)",
                        fontFamily: '"Times New Roman", serif',
                        fontWeight: 700,
                        fontSize: "20px",
                        letterSpacing: "0.05em",
                      }}
                    >
                      Photo Gallery
                    </h2>
                    <div className="relative z-10 mt-7 w-full max-w-[380px] md:max-w-[560px]">
                      <div className="overflow-hidden rounded-xl shadow-[0_12px_30px_rgba(81,20,25,0.16)]">
                        <img
                          alt="Ajmal and Nejiha holding hands"
                          className="h-auto w-full object-contain"
                          src="/images/hands.jpeg"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* ========== 4. JANUARY 2027 CALENDAR CARD ========== */}
                <section className="relative z-10 mx-auto w-[88%] max-w-[420px] md:max-w-[560px]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute block -left-[18%] top-[10%] z-20 w-[24%]"
                  >
                    <span
                      className="block"
                      style={{
                        animation: "6s ease-in-out 0.3s infinite drFloat",
                        willChange: "transform",
                      }}
                    >
                      <img
                        alt=""
                        className="block w-full max-w-none object-contain drop-shadow-[3px_4px_3px_rgba(0,0,0,0.3)]"
                        src="/images/theme/flower2-decoration.webp"
                      />
                    </span>
                  </span>

                  <div className="relative overflow-hidden rounded-[10px] px-6 py-12 md:px-10 md:py-14 text-center shadow-[4px_4px_10px_rgba(0,0,0,0.25)]">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[10px]"
                      style={{ backgroundColor: "rgb(81, 20, 25)" }}
                    />
                    <img
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 size-full max-w-none object-cover mix-blend-multiply opacity-40 rounded-[10px]"
                      src="/images/theme/paper.webp"
                    />

                    <div className="relative z-10 flex flex-col items-center gap-6">
                      <h3
                        className="font-normal uppercase text-[16px] md:text-[20px] text-center"
                        style={{
                          color: "rgb(236, 228, 216)",
                          fontFamily: 'Baskerville, "Times New Roman", serif',
                        }}
                      >
                        The reception will take place at:
                      </h3>

                      <div
                        className="text-[13px] md:text-[15px] uppercase"
                        style={{ color: "rgba(236, 228, 216, 0.75)" }}
                      >
                        SUNDAY
                      </div>

                      <div
                        className="flex items-center justify-center gap-5"
                        style={{ color: "rgb(236, 228, 216)" }}
                      >
                        <span className="text-[40px] md:text-[46px] leading-none">
                          10
                        </span>
                        <div
                          className="h-[46px] w-px"
                          style={{
                            backgroundColor: "rgba(236, 228, 216, 0.45)",
                          }}
                        />
                        <div className="flex flex-col items-start justify-center gap-1 text-left">
                          <span className="text-[12px] md:text-[16px] uppercase">
                            JANUARY
                          </span>
                          <span className="text-[18px] md:text-[24px]">
                            2027
                          </span>
                        </div>
                      </div>

                      <div
                        className="mt-3 mx-auto w-fit max-w-full overflow-hidden rounded-[10px] px-4 pb-5 pt-3"
                        style={{ backgroundColor: "rgb(236, 228, 216)" }}
                      >
                        <div
                          className="w-[280px] md:w-[330px] mx-auto"
                          style={{ color: "rgb(81, 20, 25)" }}
                        >
                          <div
                            className="text-center py-2.5 border-b"
                            style={{
                              borderColor: "rgba(81, 20, 25, 0.27)",
                              fontFamily: '"The Nautigal", cursive',
                              fontSize: "28px",
                              color: "rgb(81, 20, 25)",
                            }}
                          >
                            January 2027
                          </div>
                          <div
                            className="grid grid-cols-7 border-b-2"
                            style={{ borderColor: "rgb(81, 20, 25)" }}
                          >
                            {WEEK_DAYS.map((day) => (
                              <div
                                key={day}
                                className="text-center py-2 text-[10px] md:text-[11px] font-medium opacity-60"
                              >
                                {day}
                              </div>
                            ))}
                          </div>
                          <div className="grid grid-cols-7 gap-y-1 px-1 py-2.5">
                            {JAN_2027_BLANKS.map((b) => (
                              <div
                                key={`b-${b}`}
                                className="h-[30px] md:h-[34px]"
                              />
                            ))}
                            {JAN_2027_DAYS.map((d) =>
                              d === 10 ? (
                                <div
                                  key={d}
                                  className="flex items-center justify-center h-[30px] md:h-[34px]"
                                >
                                  <div className="relative w-[26px] h-[24px] md:w-[30px] md:h-[28px] flex items-center justify-center">
                                    <svg
                                      viewBox="0 0 24 22"
                                      className="absolute inset-0 w-full h-full drop-shadow-sm"
                                      fill="#511419"
                                    >
                                      <path d="M12 21C12 21 1.5 13.5 1.5 7.5C1.5 4.46 3.96 2 7 2C8.76 2 10.35 2.81 11.4 4.09L12 4.8L12.6 4.09C13.65 2.81 15.24 2 17 2C20.04 2 22.5 4.46 22.5 7.5C22.5 13.5 12 21 12 21Z" />
                                    </svg>
                                    <span className="relative z-10 text-[11px] md:text-[12px] font-bold text-white">
                                      10
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div
                                  key={d}
                                  className="flex items-center justify-center h-[30px] md:h-[34px]"
                                >
                                  <span className="text-[12px] md:text-[13px]">
                                    {d}
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      </div>

                      <a
                        href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Nikah+of+Ajmal+%26+Nejiha&dates=20270110T100000Z/20270110T120000Z&location=Farooque+Masjid,+Peruvalathuparamba,+Irikkur,+Kerala"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center justify-center text-sm underline underline-offset-4"
                        style={{
                          color: "rgb(236, 228, 216)",
                          fontFamily: '"Times New Roman", serif',
                        }}
                      >
                        Add to Calendar
                      </a>
                    </div>
                  </div>
                </section>

                {/* ========== 5. MAP SECTION (CASTLE #3) ========== */}
                <div className="relative z-10 overflow-x-clip">
                  <img
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute max-w-none object-contain opacity-[0.1] left-1/2 top-[-1%] w-[158%] -translate-x-1/2"
                    src="/images/theme/castle-background.webp"
                  />
                  <section className="relative z-10 flex w-full flex-col items-center px-6 py-8 md:py-10">
                    <div className="relative text-center">
                      <h3
                        className="uppercase text-center font-bold text-[18px] md:text-[20px]"
                        style={{
                          color: "rgb(81, 20, 25)",
                          fontFamily: '"Times New Roman", serif',
                          letterSpacing: "0.04em",
                        }}
                      >
                        NIKKAH CEREMONY
                      </h3>
                      <div
                        className="mx-auto mt-3 max-w-[280px] text-center text-[13px] leading-relaxed md:max-w-[440px] md:text-[14px]"
                        style={{
                          color: "rgba(81, 20, 25, 0.8)",
                          fontFamily: 'Baskerville, "Times New Roman", serif',
                        }}
                      >
                        FAROOQUE MASJID,
                        <br />
                        PERUVALATHUPARAMBA, IRIKKUR
                      </div>
                    </div>

                    <div className="relative flex flex-col items-center gap-6 w-full mt-5">
                      <iframe
                        className="h-[268px] w-full max-w-[338px] overflow-hidden rounded-[15px] md:h-[380px] md:max-w-[560px] border"
                        style={{ borderColor: "rgb(81, 20, 25)" }}
                        src="https://maps.google.com/maps?q=Farooque+Masjid+Peruvalathuparamba+Irikkur+Kerala&t=&z=16&ie=UTF8&iwloc=&output=embed"
                        loading="lazy"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Farooque Masjid Location"
                      />
                      <a
                        href="https://www.google.com/maps/dir/?api=1&destination=2G3J%206CR%20Farooque%20Masjid%2C%20Keralam%20670593%2C%20India&destination_place_id=ChIJjbnsUXw3pDsREJZp--JwPpI"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm md:text-base font-semibold transition-transform hover:scale-[1.03]"
                        style={{
                          color: "rgba(81, 20, 25, 0.85)",
                          fontFamily: 'Baskerville, "Times New Roman", serif',
                        }}
                      >
                        <svg
                          className="h-4 w-4 shrink-0"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polygon points="3 11 22 2 13 21 11 13 3 11" />
                        </svg>
                        <span>Get directions</span>
                      </a>
                    </div>
                  </section>
                </div>

                {/* ========== 6. FOOTER ========== */}
                <footer className="relative z-10 flex flex-col items-center px-6 pt-4 text-center">
                  <span
                    className="whitespace-pre-line flex flex-col items-center gap-3 text-[12px] md:text-[13px] mx-auto md:max-w-[560px] leading-relaxed"
                    style={{
                      color: "rgb(81, 20, 25)",
                      fontFamily: '"Times New Roman", serif',
                    }}
                  >
                    <span>WITH LOVE &amp; GRATITUDE 🤍</span>
                    <span>
                      YOUR PRESENCE AND BLESSINGS MEAN THE WORLD TO US.
                    </span>
                    <span>
                      THANK YOU FOR BEING A PART OF OUR SPECIAL DAY AND SHARING
                      IN THE HAPPINESS OF OUR NIKAH.
                    </span>
                    <span>
                      MAY ALLAH BLESS YOU WITH HAPPINESS, PEACE, AND ENDLESS
                      BARAKAH.
                    </span>
                    <span className="mt-3 font-semibold">
                      WITH LOVE,
                      <br />
                      AJMAL &amp; NEJIHA 🤍
                    </span>
                  </span>
                </footer>
              </div>
            </div>
          </main>
        </div>
      )}
    </>
  );
}
