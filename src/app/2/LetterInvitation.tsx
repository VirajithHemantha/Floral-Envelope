"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Cinzel, EB_Garamond, Pinyon_Script } from "next/font/google";
import { INVITATION as wedding } from "./invitation";
import ReplyCard from "./ReplyCard";
import css from "./letter.module.css";

const garamond = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-text" });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script" });
const cinzel = Cinzel({ subsets: ["latin"], weight: "500", variable: "--font-seal" });

/* 0 = sealed, 1 = flap lifting, 2 = letter sliding out, 3 = letter unfolded into the page */
type Stage = 0 | 1 | 2 | 3;

const EASE = [0.65, 0, 0.35, 1] as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const { couple, families, venue, programme } = wedding;

/* the wedding day as it reads on a calendar in Sri Lanka, whatever the guest's own time zone */
const [year, month, day] = wedding.startsAt.slice(0, 10).split("-").map(Number);
const wording = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(Date.UTC(year, month - 1, day));
const MONTH = wording({ month: "long", year: "numeric" });
const FULL_DATE = wording({ weekday: "long", day: "numeric", month: "long", year: "numeric" });

function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div
    className={className}
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 1, ease: EASE_OUT }}
  >{children}</motion.div>;
}

function Calendar() {
  const blanks = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return <div className={css.calendar} role="img" aria-label={FULL_DATE}>
    {["S", "M", "T", "W", "T", "F", "S"].map((letter, i) => <b key={i}>{letter}</b>)}
    {Array.from({ length: blanks }, (_, i) => <span key={`blank-${i}`} />)}
    {Array.from({ length }, (_, i) => i + 1 === day
      ? <strong key={i}>{day}
          {/* ringed by hand */}
          <svg viewBox="0 0 60 60" aria-hidden="true">
            <motion.path
              d="M38 6C20 1 4 14 5 31s17 26 32 21 21-23 14-35S30 3 17 11"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 1 }}
              transition={{ duration: 1.3, delay: 0.5, ease: "easeInOut", opacity: { duration: 0.1, delay: 0.5 } }}
            />
          </svg>
        </strong>
      : <span key={i}>{i + 1}</span>)}
  </div>;
}

function Countdown() {
  const [left, setLeft] = useState<number>();
  useEffect(() => {
    const start = Date.parse(wedding.startsAt);
    const tick = () => setLeft(Math.max(0, Math.ceil((start - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  if (left === 0) return null;
  const units = [["days", 86400, Infinity], ["hours", 3600, 24], ["minutes", 60, 60], ["seconds", 1, 60]] as const;
  return <div className={css.countdown} role="timer">
    {units.map(([label, size, wrap]) => <div key={label}>
      <strong>{left === undefined ? "–" : Math.floor(left / size) % wrap}</strong>{label}
    </div>)}
  </div>;
}

function Seal() {
  return <svg viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <radialGradient id="wax" cx=".36" cy=".3" r=".8">
        <stop stopColor="#c55a62" /><stop offset=".55" stopColor="#a03743" /><stop offset="1" stopColor="#7c2531" />
      </radialGradient>
    </defs>
    <path fill="url(#wax)" d="M60 4c12-1 17 6 27 10s18 7 21 18 7 17 7 28-3 18-9 27-10 17-21 21-15 8-26 8-18-3-28-8S15 99 11 88 4 70 5 59s2-19 9-28S28 17 38 12 50 5 60 4Z" />
    <circle cx="60" cy="60" r="41" fill="none" stroke="#6d1f2b" strokeOpacity=".55" strokeWidth="3" />
    <circle cx="60" cy="61.5" r="41" fill="none" stroke="#e59a9a" strokeOpacity=".5" strokeWidth="1" />
    {/* pressed into the wax: a shadow just above the letters, light on them */}
    {["#6d1f2b", "#fbe3da"].map((fill, i) => <text key={fill} x="60" y={71 + i * 1.4} textAnchor="middle" fill={fill}>
      {couple.first[0]}<tspan fontSize="17" dx="2" dy="-3">&amp;</tspan><tspan dx="2" dy="3">{couple.second[0]}</tspan>
    </text>)}
  </svg>;
}

export default function LetterInvitation() {
  const [stage, setStage] = useState<Stage>(0);
  const [guest, setGuest] = useState("");
  /* where the letter is on screen when it starts to unfold, as a clip-path inset */
  const [from, setFrom] = useState("inset(20% 10% 40% 10%)");
  const letter = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => setGuest(new URLSearchParams(location.search).get("to")?.trim() || ""), []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { if (stage === 3) page.current?.focus({ preventScroll: true }); }, [stage]);

  const unfold = () => {
    const box = letter.current?.getBoundingClientRect();
    if (box) setFrom(`inset(${Math.max(0, box.top)}px ${innerWidth - box.right}px ${Math.max(0, innerHeight - box.bottom)}px ${box.left}px)`);
    setStage(3);
  };
  const open = () => {
    if (stage) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return unfold();
    setStage(1);
    timers.current = [window.setTimeout(() => setStage(2), 1350), window.setTimeout(unfold, 2750)];
  };

  const opened = stage > 0;
  const out = stage >= 2;
  const map = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${venue.name}, ${venue.country}`);

  return <MotionConfig reducedMotion="user"><main className={`${css.scene} ${garamond.variable} ${pinyon.variable} ${cinzel.variable}`}>
    <div className={css.desk} inert={stage === 3}>
      <motion.div className={css.greeting} animate={{ opacity: opened ? 0 : 1 }} transition={{ duration: 0.5 }}>
        <p className={css.script}>{guest ? `Dear ${guest},` : "Dear friends,"}</p>
        <p>there is a letter for you</p>
      </motion.div>

      <motion.div
        className={css.envelope}
        onClick={open}
        animate={{ y: opened ? "24%" : "0%" }}
        transition={{ duration: 1.2, ease: EASE }}
      >
        <div className={css.inside} />
        <motion.div
          className={css.flap}
          style={{ originY: 0, transformPerspective: 1300 }}
          initial={false}
          animate={{ rotateX: opened ? 180 : 0, zIndex: opened ? 1 : 5 }}
          transition={{ duration: 1.1, delay: 0.25, ease: EASE, zIndex: { delay: 0.8, duration: 0 } }}
        >
          <div className={css.flapFront} />
          <div className={css.flapLining} />
        </motion.div>
        <motion.div
          ref={letter}
          className={css.letter}
          initial={false}
          animate={{ y: out ? "-50%" : "0%" }}
          transition={{ duration: 1.3, ease: EASE }}
        >
          <p className={css.script}>{couple.first} &amp; {couple.second}</p>
        </motion.div>
        <svg className={css.pocket} viewBox="0 0 300 204" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 L156 112 L0 204Z" fill="#2c5045" />
          <path d="M300 0 L144 112 L300 204Z" fill="#294b41" />
          <path d="M0 204 L141 97 Q150 90 159 97 L300 204Z" fill="#315a4d" />
        </svg>
        <motion.div
          className={css.seal}
          initial={false}
          animate={{ opacity: opened ? 0 : 1, scale: opened ? 1.25 : 1 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        ><Seal /></motion.div>
      </motion.div>

      <motion.button
        type="button"
        className={css.button}
        onClick={open}
        animate={{ opacity: opened ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      >Open the letter</motion.button>
    </div>

    {stage === 3 && <motion.div
      ref={page}
      className={css.page}
      tabIndex={-1}
      initial={{ clipPath: from, opacity: 0 }}
      animate={{ clipPath: "inset(0px 0px 0px 0px)", opacity: 1 }}
      transition={{ duration: 1.3, ease: EASE, opacity: { duration: 0.35 } }}
    >
      <article className={css.paper}>
        <motion.header
          className={css.head}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.5, ease: EASE_OUT }}
        >
          <img className={css.flowers} src="/images/44.png" alt="" />
          <p>Wedding Invitation</p>
          <h1 className={css.script}>{couple.first} <span>&amp;</span> {couple.second}</h1>
          <div className={css.garden}>
            <img src="/images/couple-kiss.webp" width={670} height={844} alt="" />
          </div>
          <img className={css.flowers} src="/images/44.png" alt="" />
          <img className={css.flowers} src="/images/44.png" alt="" />
        </motion.header>

        <section>
          <Reveal>
            <h2>{MONTH}</h2>
            <Calendar />
          </Reveal>
          <Reveal><Countdown /></Reveal>
        </section>

        <section className={css.families}>
          {families.map(({ role, parents }, i) => <Reveal key={role}>
            <h2 className={css.script}>{i ? couple.second : couple.first}</h2>
            <p><em>{role}</em><br />{parents[0]}<br />&amp; {parents[1]}</p>
          </Reveal>)}
        </section>

        <section>
          <Reveal className={css.postcard}>
            <div className={css.stamp}><div><span>{venue.city}</span></div></div>
            <svg className={css.postmark} viewBox="0 0 150 70" aria-hidden="true">
              <circle cx="35" cy="35" r="32" /><circle cx="35" cy="35" r="21" />
              <text x="35" y="33">{wording({ day: "numeric", month: "short" })}</text><text x="35" y="43">{year}</text>
              <path d="M68 20q10-7 20 0t20 0 20 0 20 0M70 30q10-7 19 0t20 0 20 0 20 0M70 40q10-7 19 0t20 0 20 0 20 0M68 50q10-7 20 0t20 0 20 0 20 0" />
            </svg>
            <h2>Join us at {venue.time}</h2>
            <address>
              <span>{venue.hall}</span><span>{venue.name}</span><span>{venue.country}</span>
            </address>
            <a className={css.button} href={map} target="_blank" rel="noreferrer">View map</a>
          </Reveal>
        </section>

        <section>
          <Reveal>
            <h2>The day</h2>
            <ol className={css.programme}>
              {programme.map(([time, event]) => <li key={event}><span>{event}</span><i /><time>{time}</time></li>)}
            </ol>
          </Reveal>
        </section>

        <section className={css.reply}>
          <Reveal className={css.replyCard}>
            <h2 className={css.script}>Kindly reply</h2>
            <ReplyCard key={guest} guest={guest} />
          </Reveal>
          <footer>
            Want a beautiful wedding website like this? Create yours with{" "}
            <a href="https://wa.me/94707819074" target="_blank" rel="noreferrer">invitemint</a>
          </footer>
        </section>
      </article>
    </motion.div>}
  </main></MotionConfig>;
}
