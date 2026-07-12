"use client";

import { useMemo, useState } from "react";

type Advisor = {
  id: number;
  name: string;
  specialty: string;
  experience: number;
  languages: string;
  rating: string;
  orders: string;
  price: number;
  image: string;
  status: "Available" | "Busy";
  badge?: string;
};

const advisors: Advisor[] = [
  {
    id: 1,
    name: "Aarav Sharma",
    specialty: "Vedic · Numerology",
    experience: 14,
    languages: "Hindi, English",
    rating: "4.96",
    orders: "12k+",
    price: 24,
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=360&q=85",
    status: "Available",
    badge: "Top guide",
  },
  {
    id: 2,
    name: "Meera Joshi",
    specialty: "Tarot · Relationships",
    experience: 9,
    languages: "English, Marathi",
    rating: "4.92",
    orders: "8k+",
    price: 18,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=360&q=85",
    status: "Available",
    badge: "First chat free",
  },
  {
    id: 3,
    name: "Devika Rao",
    specialty: "Kundli · Career",
    experience: 11,
    languages: "Hindi, Telugu",
    rating: "4.89",
    orders: "10k+",
    price: 22,
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=360&q=85",
    status: "Available",
  },
  {
    id: 4,
    name: "Kabir Anand",
    specialty: "Vastu · Lal Kitab",
    experience: 17,
    languages: "Hindi, Punjabi",
    rating: "4.94",
    orders: "15k+",
    price: 30,
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=360&q=85",
    status: "Busy",
    badge: "Most trusted",
  },
  {
    id: 5,
    name: "Naina Kapoor",
    specialty: "Tarot · Life Coach",
    experience: 7,
    languages: "Hindi, English",
    rating: "4.98",
    orders: "6k+",
    price: 20,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=360&q=85",
    status: "Available",
    badge: "Rising star",
  },
  {
    id: 6,
    name: "Ishaan Bhat",
    specialty: "KP · Palmistry",
    experience: 12,
    languages: "English, Kannada",
    rating: "4.91",
    orders: "9k+",
    price: 26,
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=360&q=85",
    status: "Available",
  },
];

const signs = [
  ["Aries", "♈", "Mar 21 – Apr 19", "Your courage opens a door today. Ask clearly for what you need, then let the answer find you.", "8", "Coral"],
  ["Taurus", "♉", "Apr 20 – May 20", "Slow progress is still progress. A practical choice around money brings surprising peace.", "6", "Sage"],
  ["Gemini", "♊", "May 21 – Jun 20", "A conversation shifts your perspective. Listen for the meaning behind the words.", "3", "Gold"],
  ["Cancer", "♋", "Jun 21 – Jul 22", "Protect your quiet without closing your heart. Home is where your clarity begins today.", "4", "Pearl"],
  ["Leo", "♌", "Jul 23 – Aug 22", "Your warmth draws the right people closer. Lead generously, not loudly.", "1", "Amber"],
  ["Virgo", "♍", "Aug 23 – Sep 22", "One small correction changes the whole picture. Trust your eye for detail.", "5", "Olive"],
  ["Libra", "♎", "Sep 23 – Oct 22", "Balance arrives when you stop negotiating with your own needs. Choose the honest path.", "2", "Rose"],
  ["Scorpio", "♏", "Oct 23 – Nov 21", "Something hidden becomes useful information. Respond with patience, not suspicion.", "9", "Plum"],
  ["Sagittarius", "♐", "Nov 22 – Dec 21", "A fresh idea wants movement. Take the first step before the map is complete.", "7", "Saffron"],
  ["Capricorn", "♑", "Dec 22 – Jan 19", "A long-term effort begins to show. Let consistency—not urgency—set the pace.", "10", "Indigo"],
  ["Aquarius", "♒", "Jan 20 – Feb 18", "Your unusual approach is the advantage. Share it with someone who sees possibilities.", "11", "Sky"],
  ["Pisces", "♓", "Feb 19 – Mar 20", "Intuition speaks softly today. Make room for the answer before making the decision.", "12", "Lavender"],
];

const services = [
  { icon: "☼", title: "Daily horoscope", copy: "A personal forecast for your sign", action: "Read today" },
  { icon: "⌘", title: "Birth chart", copy: "Generate your Vedic kundli in seconds", action: "Create free" },
  { icon: "♡", title: "Compatibility", copy: "See how two birth charts connect", action: "Check a match" },
  { icon: "✦", title: "Today’s panchang", copy: "Tithi, nakshatra and auspicious timing", action: "View timings" },
];

export default function Home() {
  const [category, setCategory] = useState("All guides");
  const [query, setQuery] = useState("");
  const [selectedSign, setSelectedSign] = useState(0);
  const [selectedAdvisor, setSelectedAdvisor] = useState<Advisor | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState("");

  const visibleAdvisors = useMemo(() => {
    return advisors.filter((advisor) => {
      const matchesCategory =
        category === "All guides" ||
        advisor.specialty.toLowerCase().includes(category.toLowerCase());
      const haystack = `${advisor.name} ${advisor.specialty} ${advisor.languages}`.toLowerCase();
      return matchesCategory && haystack.includes(query.toLowerCase());
    });
  }, [category, query]);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  function scrollToGuides() {
    document.getElementById("guides")?.scrollIntoView({ behavior: "smooth" });
  }

  function toggleFavorite(id: number) {
    setFavorites((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <main>
      <div className="offer-bar">
        <span>✦</span> Your first 5 minutes are on us
        <button onClick={scrollToGuides}>Find a guide →</button>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Jyotir home">
          <span className="brand-mark">✦</span>
          <span>JYOTIR</span>
        </a>
        <nav className={mobileOpen ? "nav-links nav-open" : "nav-links"} aria-label="Main navigation">
          <a href="#guides" onClick={() => setMobileOpen(false)}>Consult a guide</a>
          <a href="#horoscope" onClick={() => setMobileOpen(false)}>Horoscope</a>
          <a href="#services" onClick={() => setMobileOpen(false)}>Free tools</a>
          <a href="#how-it-works" onClick={() => setMobileOpen(false)}>How it works</a>
        </nav>
        <div className="header-actions">
          <label className="language-select">
            <span className="sr-only">Language</span>
            <select aria-label="Select language" defaultValue="EN">
              <option>EN</option>
              <option>हिं</option>
              <option>தமிழ்</option>
            </select>
          </label>
          <button className="sign-in" onClick={() => notify("Sign-in will be available in the full app.")}>Sign in</button>
          <button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? "×" : "☰"}</button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span /> PERSONAL GUIDANCE, ON DEMAND</p>
          <h1>Clarity, written<br />in the <em>stars.</em></h1>
          <p className="hero-lede">
            Connect with a verified astrologer for thoughtful, private guidance—on love, career, family, or the question that keeps circling back.
          </p>
          <div className="hero-actions">
            <button className="primary-button" onClick={scrollToGuides}>Start a free chat <span>↗</span></button>
            <button className="text-button" onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}>See how it works <span>↓</span></button>
          </div>
          <div className="trust-row">
            <div className="avatar-stack" aria-hidden="true">
              {advisors.slice(0, 4).map((advisor) => <img key={advisor.id} src={advisor.image} alt="" />)}
            </div>
            <div><strong>4.9</strong> <span className="stars">★★★★★</span><small>from 18,400+ conversations</small></div>
          </div>
        </div>

        <div className="hero-visual" aria-label="Preview of an astrology consultation">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="constellation" aria-hidden="true">·　✦　　·<br />　·　　✧　·<br />✦　　·</div>
          <div className="consult-card">
            <div className="consult-top">
              <div className="live-label"><span /> LIVE CONSULTATION</div>
              <span>•••</span>
            </div>
            <div className="consult-guide">
              <div className="photo-wrap"><img src={advisors[1].image} alt="Meera Joshi" /><i /></div>
              <div><strong>Meera Joshi</strong><span>Tarot & relationship guide</span><small>★ 4.92 · 8k+ readings</small></div>
            </div>
            <div className="message-bubble">“The pattern feels uncertain—but it isn’t closed. Shall we look at the timing together?”</div>
            <div className="quick-topics"><span>Love</span><span>Timing</span><span>Career</span></div>
            <button onClick={() => setSelectedAdvisor(advisors[1])}><span>◌</span> Chat with Meera <b>Free for 5 min</b></button>
          </div>
          <div className="floating-note note-one"><span>4.9 ★</span><small>Highly rated guides</small></div>
          <div className="floating-note note-two"><i /> <span>27 guides online</span></div>
        </div>
      </section>

      <section className="numbers" aria-label="Jyotir platform statistics">
        <div><strong>2,400+</strong><span>verified guides</span></div>
        <div><strong>3.8M</strong><span>questions answered</span></div>
        <div><strong>12 sec</strong><span>average first reply</span></div>
        <div><strong>11</strong><span>Indian languages</span></div>
      </section>

      <section className="section services-section" id="services">
        <div className="section-heading split-heading">
          <div><p className="eyebrow"><span /> EXPLORE FOR FREE</p><h2>A little cosmic context,<br />before the conversation.</h2></div>
          <p>Simple, thoughtful tools for understanding your day, your chart, and the people you care about.</p>
        </div>
        <div className="service-grid">
          {services.map((service, index) => (
            <article className="service-card" key={service.title}>
              <div className={`service-icon icon-${index}`}>{service.icon}</div>
              <h3>{service.title}</h3><p>{service.copy}</p>
              <button onClick={() => notify(`${service.title} is ready to explore.`)}>{service.action} <span>↗</span></button>
            </article>
          ))}
        </div>
      </section>

      <section className="section advisors-section" id="guides">
        <div className="section-heading advisors-heading">
          <div><p className="eyebrow light"><span /> AVAILABLE NOW</p><h2>Meet your guide.</h2></div>
          <p>Every guide is identity-verified, skill-tested, and reviewed after every conversation.</p>
        </div>
        <div className="filters">
          <div className="filter-pills" role="group" aria-label="Filter guides by specialty">
            {["All guides", "Vedic", "Tarot", "Career", "Vastu"].map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          <label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name or language" aria-label="Search guides" /></label>
        </div>
        <div className="advisor-grid">
          {visibleAdvisors.map((advisor) => (
            <article className="advisor-card" key={advisor.id}>
              <div className="advisor-photo">
                <img src={advisor.image} alt={`${advisor.name}, ${advisor.specialty} guide`} />
                {advisor.badge && <span className="advisor-badge">✦ {advisor.badge}</span>}
                <button className={favorites.includes(advisor.id) ? "heart saved" : "heart"} onClick={() => toggleFavorite(advisor.id)} aria-label={`${favorites.includes(advisor.id) ? "Remove" : "Add"} ${advisor.name} ${favorites.includes(advisor.id) ? "from" : "to"} favorites`}>♥</button>
              </div>
              <div className="advisor-body">
                <div className="advisor-name-row"><div><h3>{advisor.name}</h3><p>{advisor.specialty}</p></div><span className="advisor-rating">★ {advisor.rating}</span></div>
                <div className="advisor-meta"><span>{advisor.experience} years</span><span>{advisor.languages}</span><span>{advisor.orders} sessions</span></div>
                <div className="advisor-bottom">
                  <div><small>FROM</small><strong>₹{advisor.price}<span>/min</span></strong></div>
                  <button className={advisor.status === "Busy" ? "busy" : ""} onClick={() => advisor.status === "Busy" ? notify(`${advisor.name} will be free in about 8 minutes.`) : setSelectedAdvisor(advisor)}>{advisor.status === "Busy" ? "Notify me" : "Chat now"}</button>
                </div>
              </div>
            </article>
          ))}
          {visibleAdvisors.length === 0 && <div className="empty-state"><span>☾</span><h3>No guides found</h3><p>Try a different name, language, or specialty.</p><button onClick={() => { setCategory("All guides"); setQuery(""); }}>Clear filters</button></div>}
        </div>
      </section>

      <section className="horoscope-section" id="horoscope">
        <div className="horoscope-intro">
          <p className="eyebrow"><span /> YOUR DAY IN THE SKY</p>
          <h2>Today’s<br /><em>horoscope.</em></h2>
          <p>Choose your sun sign for a gentle read on the energy around you today.</p>
          <div className="day-stamp"><span>{new Date().toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()}</span><strong>{new Date().getDate()}</strong><small>{new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</small></div>
        </div>
        <div className="zodiac-panel">
          <div className="sign-picker" role="listbox" aria-label="Choose zodiac sign">
            {signs.map((sign, index) => <button key={sign[0]} className={selectedSign === index ? "selected" : ""} onClick={() => setSelectedSign(index)} aria-label={sign[0]} aria-selected={selectedSign === index}><span>{sign[1]}</span><small>{sign[0].slice(0, 3).toUpperCase()}</small></button>)}
          </div>
          <article className="reading-card">
            <div className="reading-symbol">{signs[selectedSign][1]}</div>
            <div className="reading-copy"><p>{signs[selectedSign][2]}</p><h3>{signs[selectedSign][0]}</h3><blockquote>“{signs[selectedSign][3]}”</blockquote><button onClick={() => notify(`Your full ${signs[selectedSign][0]} reading is being prepared.`)}>Read your full forecast <span>→</span></button></div>
            <div className="luck-list"><div><small>LUCKY NUMBER</small><strong>{signs[selectedSign][4]}</strong></div><div><small>LUCKY COLOUR</small><strong>{signs[selectedSign][5]}</strong></div><div><small>ENERGY</small><strong>★★★★<i>★</i></strong></div></div>
          </article>
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-heading centered"><p className="eyebrow"><span /> SIMPLE & PRIVATE</p><h2>From question to clarity.</h2><p>No appointments. No awkward forms. Just a thoughtful conversation when you need it.</p></div>
        <div className="steps-grid">
          <article><span>01</span><div className="step-icon">⌕</div><h3>Choose your guide</h3><p>Filter by expertise, language, availability, and price.</p></article>
          <article><span>02</span><div className="step-icon">◌</div><h3>Start privately</h3><p>Chat or call instantly. Your first five minutes are free.</p></article>
          <article><span>03</span><div className="step-icon">✦</div><h3>Leave with clarity</h3><p>Get an honest perspective and practical next steps.</p></article>
        </div>
      </section>

      <section className="story-section">
        <div className="quote-mark">“</div>
        <blockquote>Meera didn’t tell me what I wanted to hear. She helped me notice what I already knew—and make a calmer decision.</blockquote>
        <div className="story-person"><img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=180&q=85" alt="Rhea, Jyotir member" /><div><strong>Rhea M.</strong><span>Mumbai · Jyotir member</span></div><span className="stars">★★★★★</span></div>
      </section>

      <section className="final-cta">
        <div className="cta-stars">✦　·　✧</div>
        <p className="eyebrow light"><span /> SOME ANSWERS NEED A CONVERSATION</p>
        <h2>Your question is<br />worth <em>asking.</em></h2>
        <p>Find a guide who speaks your language—literally and intuitively.</p>
        <button className="primary-button" onClick={scrollToGuides}>Meet your guide <span>↗</span></button>
      </section>

      <footer>
        <div className="footer-brand"><a className="brand" href="#top"><span className="brand-mark">✦</span><span>JYOTIR</span></a><p>Human guidance, thoughtfully delivered.</p></div>
        <div className="footer-links"><div><strong>Explore</strong><a href="#guides">Consult a guide</a><a href="#horoscope">Daily horoscope</a><a href="#services">Free tools</a></div><div><strong>Company</strong><a href="#how-it-works">How it works</a><a href="#top">About Jyotir</a><a href="#top">Guide standards</a></div><div><strong>Support</strong><a href="mailto:hello@jyotir.example">Help centre</a><a href="#top">Safety</a><a href="#top">Contact</a></div></div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Jyotir. For guidance and reflection only.</span><div><a href="#top">Privacy</a><a href="#top">Terms</a></div></div>
      </footer>

      {selectedAdvisor && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelectedAdvisor(null)}>
          <section className="chat-modal" role="dialog" aria-modal="true" aria-labelledby="chat-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedAdvisor(null)} aria-label="Close dialog">×</button>
            <p className="eyebrow"><span /> PRIVATE CONSULTATION</p>
            <div className="modal-advisor"><div className="photo-wrap"><img src={selectedAdvisor.image} alt="" /><i /></div><div><h2 id="chat-title">Chat with {selectedAdvisor.name}</h2><p>{selectedAdvisor.specialty} · {selectedAdvisor.languages}</p></div></div>
            <div className="modal-promise"><span>✦</span><div><strong>Your first 5 minutes are free</strong><p>After that, ₹{selectedAdvisor.price}/min. End the chat anytime.</p></div></div>
            <label className="question-label">What would you like guidance on?</label>
            <div className="topic-options"><button>Love</button><button>Career</button><button>Family</button><button>Something else</button></div>
            <textarea placeholder="Share a little context (optional)" aria-label="Share context" rows={3} />
            <button className="start-chat" onClick={() => { setSelectedAdvisor(null); notify(`${selectedAdvisor.name} has received your request. You’re next in line.`); }}>Start free chat <span>→</span></button>
            <small className="privacy-note">⌾ Private, encrypted, and never shared with other guides.</small>
          </section>
        </div>
      )}

      {toast && <div className="toast" role="status"><span>✦</span>{toast}</div>}
    </main>
  );
}
