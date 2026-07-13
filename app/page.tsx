"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Language, translations } from "./translations";

type SessionPackage = {
  id: string;
  minutes: number;
  price: number;
  featured?: boolean;
};

type BookingForm = {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
  question: string;
  date: string;
  time: string;
};

const packages: SessionPackage[] = [
  {
    id: "clarity",
    minutes: 15,
    price: 799,
  },
  {
    id: "deep-dive",
    minutes: 30,
    price: 1399,
    featured: true,
  },
  {
    id: "full-reading",
    minutes: 60,
    price: 2499,
  },
];

const initialForm: BookingForm = {
  name: "",
  email: "",
  phone: "",
  birthDate: "",
  birthTime: "",
  birthPlace: "",
  question: "",
  date: "",
  time: "",
};

const timeSlots = ["10:00 AM", "11:30 AM", "2:00 PM", "4:30 PM", "7:00 PM"];

function formatMoney(value: number, language: Language) {
  return new Intl.NumberFormat(language === "hi" ? "hi-IN" : "en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [selectedId, setSelectedId] = useState("deep-dive");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<BookingForm>(initialForm);
  const [paying, setPaying] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [studioOpen, setStudioOpen] = useState(false);
  const [roomOpen, setRoomOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [callEnded, setCallEnded] = useState(false);
  const [toast, setToast] = useState("");
  const [minDate, setMinDate] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedPackage = useMemo(
    () => packages.find((item) => item.id === selectedId) ?? packages[1],
    [selectedId],
  );
  const copy = translations[language];
  const selectedPackageCopy = copy.packages.items[selectedPackage.id as keyof typeof copy.packages.items];

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("jyotir-language");
    if (savedLanguage === "hi") {
      setLanguage("hi");
      document.documentElement.lang = "hi";
    }

    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    setMinDate(local.toISOString().slice(0, 10));
    const tomorrow = new Date(local);
    tomorrow.setDate(tomorrow.getDate() + 1);
    setForm((current) =>
      current.date ? current : { ...current, date: tomorrow.toISOString().slice(0, 10) },
    );

    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function changeLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);
    window.localStorage.setItem("jyotir-language", nextLanguage);
    document.documentElement.lang = nextLanguage;
  }

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  }

  function updateField<K extends keyof BookingForm>(key: K, value: BookingForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function choosePackage(id: string) {
    setSelectedId(id);
    setStep(1);
    setBookingOpen(true);
  }

  function submitDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStep(2);
  }

  function submitSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStep(3);
  }

  function completeDemoPayment() {
    setPaying(true);
    window.setTimeout(() => {
      const id = `JY-${String(Date.now()).slice(-6)}`;
      setBookingId(id);
      setPaying(false);
      setConfirmed(true);
      setStep(4);
      notify(copy.toast.confirmed);
    }, 1100);
  }

  async function enableCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraReady(true);
      setCallEnded(false);
    } catch {
      notify(copy.toast.camera);
    }
  }

  function startRecording() {
    if (!streamRef.current || !consent) return;

    chunksRef.current = [];
    const recorder = new MediaRecorder(streamRef.current);
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "video/webm" });
      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(URL.createObjectURL(blob));
    };
    recorder.start(1000);
    setRecording(true);
    setRemainingSeconds(selectedPackage.minutes * 60);
    timerRef.current = setInterval(() => {
      setRemainingSeconds((current) => Math.max(0, current - 1));
    }, 1000);
  }

  function endCall() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setRecording(false);
    setCameraReady(false);
    setCallEnded(true);
    notify(copy.toast.ended);
  }

  function resetDemo() {
    endCall();
    setForm(initialForm);
    setConfirmed(false);
    setBookingId("");
    setStep(1);
    setBookingOpen(false);
    setRoomOpen(false);
    setStudioOpen(false);
    setConsent(false);
    setDownloadUrl("");
    setCallEnded(false);
  }

  const minutes = Math.floor(remainingSeconds / 60).toString().padStart(2, "0");
  const seconds = (remainingSeconds % 60).toString().padStart(2, "0");

  return (
    <main lang={language}>
      <div className="notice-bar">
        <span>✦</span> {copy.notice}
        <button onClick={() => document.getElementById("packages")?.scrollIntoView({ behavior: "smooth" })}>{copy.bookNow} →</button>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label={copy.brandHome}>
          <span className="brand-mark">✦</span><span>JYOTIR</span>
        </a>
        <nav aria-label={copy.mainNavigation}>
          <a href="#about">{copy.nav.about}</a><a href="#packages">{copy.nav.sessions}</a><a href="#journey">{copy.nav.process}</a><a href="#reviews">{copy.nav.reviews}</a>
        </nav>
        <div className="header-actions">
          <div className="language-toggle" role="group" aria-label="Language / भाषा">
            <button className={language === "en" ? "active" : ""} onClick={() => changeLanguage("en")} aria-pressed={language === "en"}>EN</button>
            <button className={language === "hi" ? "active" : ""} onClick={() => changeLanguage("hi")} aria-pressed={language === "hi"}>हिंदी</button>
          </div>
          <button className="studio-link" onClick={() => setStudioOpen(true)}>{copy.console}</button>
          <button className="header-book" onClick={() => setBookingOpen(true)}>{copy.bookVideo}</button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span /> {copy.hero.eyebrow}</p>
          <h1>{copy.hero.line1}<br />{copy.hero.line2}<br /><em>{copy.hero.line3}</em></h1>
          <p className="hero-text">{copy.hero.text}</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => setBookingOpen(true)}>{copy.hero.book} <span>↗</span></button>
            <a href="#about">{copy.hero.meet} <span>↓</span></a>
          </div>
          <div className="hero-assurance"><div><strong>4.96 ★</strong><span>{copy.hero.consultations}</span></div><div><strong>{copy.hero.years}</strong><span>{copy.hero.practice}</span></div><div><strong>100%</strong><span>{copy.hero.private}</span></div></div>
        </div>

        <div className="hero-profile">
          <div className="celestial-ring ring-one" /><div className="celestial-ring ring-two" />
          <div className="profile-card">
            <div className="profile-photo"><img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=90" alt="Acharya Aarav Sharma" /><span><i /> {copy.profile.available}</span></div>
            <div className="profile-info"><p>{copy.profile.label}</p><h2>Acharya Aarav Sharma</h2><span>{copy.profile.expertise}</span><div><b>हिंदी</b><b>English</b><b>ਪੰਜਾਬੀ</b></div></div>
          </div>
          <div className="floating-card secure-card"><span>⌾</span><div><strong>{copy.profile.secure}</strong><small>{copy.profile.consent}</small></div></div>
          <div className="floating-card rating-card"><strong>4.96</strong><span>★★★★★</span><small>{copy.profile.verified}</small></div>
        </div>
      </section>

      <section className="trust-strip">
        {copy.trust.map(([title, text], index) => <div key={title}><span>{String(index + 1).padStart(2, "0")}</span><p><strong>{title}</strong>{text}</p></div>)}
      </section>

      <section className="about-section" id="about">
        <div className="about-portrait"><img src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=900&q=85" alt={copy.about.imageAlt} /><div className="experience-seal"><strong>14</strong><span>{copy.about.years}<br />{copy.about.practice}</span></div></div>
        <div className="about-copy"><p className="eyebrow"><span /> {copy.about.eyebrow}</p><h2>{copy.about.title1}<br />{copy.about.title2}</h2><p>{copy.about.text}</p><blockquote>{copy.about.quote}</blockquote><div className="specialties">{copy.about.specialties.map((specialty) => <span key={specialty}>{specialty}</span>)}</div></div>
      </section>

      <section className="packages-section" id="packages">
        <div className="section-heading centered"><p className="eyebrow light"><span /> {copy.packages.eyebrow}</p><h2>{copy.packages.title}</h2><p>{copy.packages.intro}</p></div>
        <div className="package-grid">
          {packages.map((item) => {
            const itemCopy = copy.packages.items[item.id as keyof typeof copy.packages.items];
            return <article className={item.featured ? "package-card featured" : "package-card"} key={item.id}>
              {item.featured && <span className="popular">{copy.packages.popular}</span>}
              <p>{itemCopy.name.toUpperCase()}</p><h3>{item.minutes}<span>{copy.packages.minutes}</span></h3><div className="package-price">{formatMoney(item.price, language)}</div><p className="package-description">{itemCopy.description}</p>
              <ul><li><i>✓</i> {copy.packages.live}</li><li><i>✓</i> {copy.packages.recording}</li><li><i>✓</i> {copy.packages.reminders}</li></ul>
              <button onClick={() => choosePackage(item.id)}>{copy.packages.choose} {item.minutes} {copy.packages.minutes} <span>→</span></button>
            </article>;
          })}
        </div>
        <p className="package-note">{copy.packages.note}</p>
      </section>

      <section className="journey-section" id="journey">
        <div className="journey-title"><p className="eyebrow"><span /> {copy.journey.eyebrow}</p><h2>{copy.journey.title1}<br />{copy.journey.title2}</h2><p>{copy.journey.intro}</p></div>
        <div className="journey-steps">
          {copy.journey.steps.map(([title, text], index) => <article key={title}><span>{String(index + 1).padStart(2, "0")}</span><div>{["⌁", "✉", "▣", "✦"][index]}</div><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section className="review-section" id="reviews">
        <p className="eyebrow"><span /> {copy.review.eyebrow}</p><blockquote>{copy.review.quote}</blockquote><div className="review-person"><div>RM</div><p><strong>Rhea M.</strong><span>{copy.review.detail}</span></p><b>★★★★★</b></div>
      </section>

      <section className="final-cta"><p className="eyebrow light"><span /> {copy.cta.eyebrow}</p><h2>{copy.cta.title1}<br />{copy.cta.title2}</h2><p>{copy.cta.text}</p><button className="primary-button" onClick={() => setBookingOpen(true)}>{copy.cta.button} <span>↗</span></button></section>

      <footer><a className="brand" href="#top"><span className="brand-mark">✦</span><span>JYOTIR</span></a><p>{copy.footer.text}</p><div><a href="#about">{copy.nav.about}</a><a href="#packages">{copy.nav.sessions}</a><a href="#journey">{copy.footer.process}</a><button onClick={() => setStudioOpen(true)}>{copy.console}</button></div><small>{copy.footer.legal}</small></footer>

      {bookingOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setBookingOpen(false)}>
          <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label={copy.booking.close} onClick={() => setBookingOpen(false)}>×</button>
            <div className="booking-progress"><span className={step >= 1 ? "active" : ""}>1</span><i /><span className={step >= 2 ? "active" : ""}>2</span><i /><span className={step >= 3 ? "active" : ""}>3</span><i /><span className={step >= 4 ? "active" : ""}>✓</span></div>

            {step === 1 && (
              <form onSubmit={submitDetails} className="booking-step">
                <p className="eyebrow"><span /> {copy.booking.step} 1 {copy.booking.of}</p><h2 id="booking-title">{copy.booking.introTitle}</h2><p className="step-lede">{copy.booking.introText}</p>
                <div className="selected-package"><div><small>{copy.booking.yourSession}</small><strong>{selectedPackageCopy.name} · {selectedPackage.minutes} {copy.booking.min}</strong></div><b>{formatMoney(selectedPackage.price, language)}</b><button type="button" onClick={() => { setBookingOpen(false); document.getElementById("packages")?.scrollIntoView({ behavior: "smooth" }); }}>{copy.booking.change}</button></div>
                <div className="form-grid"><label><span>{copy.booking.fullName}</span><input required value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder={copy.booking.yourName} /></label><label><span>{copy.booking.email}</span><input required type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="you@example.com" /></label><label><span>{copy.booking.whatsapp}</span><input required type="tel" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="+91 98765 43210" /></label><label><span>{copy.booking.birthPlace}</span><input required value={form.birthPlace} onChange={(e) => updateField("birthPlace", e.target.value)} placeholder={copy.booking.cityCountry} /></label><label><span>{copy.booking.birthDate}</span><input type="date" value={form.birthDate} onChange={(e) => updateField("birthDate", e.target.value)} /></label><label><span>{copy.booking.birthTime}</span><input type="time" value={form.birthTime} onChange={(e) => updateField("birthTime", e.target.value)} /></label></div>
                <label className="wide-field"><span>{copy.booking.guidance}</span><textarea required rows={3} value={form.question} onChange={(e) => updateField("question", e.target.value)} placeholder={copy.booking.questionPlaceholder} /></label>
                <button className="continue-button" type="submit">{copy.booking.chooseDate} <span>→</span></button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={submitSchedule} className="booking-step">
                <p className="eyebrow"><span /> {copy.booking.step} 2 {copy.booking.of}</p><h2 id="booking-title">{copy.booking.timeTitle}</h2><p className="step-lede">{copy.booking.timeText}</p>
                <label className="date-field"><span>{copy.booking.consultationDate}</span><input required min={minDate} type="date" value={form.date} onChange={(e) => updateField("date", e.target.value)} /></label>
                <div className="time-label">{copy.booking.available}</div><div className="time-grid">{timeSlots.map((time) => <button type="button" className={form.time === time ? "selected" : ""} key={time} onClick={() => { updateField("time", time); if (!form.date) updateField("date", minDate); }}>{time}</button>)}</div>
                <div className="modal-actions"><button type="button" className="back-button" onClick={() => setStep(1)}>← {copy.booking.back}</button><button className="continue-button" disabled={!form.time || !form.date} type="submit">{copy.booking.reviewPay} <span>→</span></button></div>
              </form>
            )}

            {step === 3 && (
              <div className="booking-step">
                <p className="eyebrow"><span /> {copy.booking.step} 3 {copy.booking.of}</p><h2 id="booking-title">{copy.booking.reviewTitle}</h2><p className="step-lede">{copy.booking.reviewText}</p>
                <div className="checkout-summary"><div><span>{copy.booking.consultation}</span><strong>{selectedPackageCopy.name} · {selectedPackage.minutes} {copy.packages.minutes}</strong></div><div><span>{copy.booking.dateTime}</span><strong>{form.date} {copy.booking.at} {form.time} IST</strong></div><div><span>{copy.booking.with}</span><strong>Acharya Aarav Sharma</strong></div><div className="total"><span>{copy.booking.total}</span><strong>{formatMoney(selectedPackage.price, language)}</strong></div></div>
                <div className="demo-payment"><span>⌾</span><div><strong>{copy.booking.secureDemo}</strong><p>{copy.booking.noCharge}</p></div></div>
                <div className="modal-actions"><button className="back-button" onClick={() => setStep(2)}>← {copy.booking.back}</button><button className="pay-button" disabled={paying} onClick={completeDemoPayment}>{paying ? copy.booking.confirming : `${copy.booking.pay} ${formatMoney(selectedPackage.price, language)} ${copy.booking.securely}`} <span>→</span></button></div>
              </div>
            )}

            {step === 4 && confirmed && (
              <div className="booking-step confirmation-step">
                <div className="success-mark">✓</div><p className="eyebrow"><span /> {copy.booking.confirmed}</p><h2 id="booking-title">{copy.booking.reserved}</h2><p className="step-lede">{copy.booking.booking} <strong>{bookingId}</strong> · {form.date} {copy.booking.at} {form.time} IST</p>
                <div className="notification-grid"><div><span>✉</span><p><strong>{copy.booking.clientEmail}</strong><small>{form.email || copy.booking.emailQueued}</small></p><b>{copy.booking.demoSent}</b></div><div><span>◉</span><p><strong>{copy.booking.clientWhatsapp}</strong><small>{form.phone || copy.booking.messageQueued}</small></p><b>{copy.booking.demoSent}</b></div><div><span>✉</span><p><strong>{copy.booking.astrologerEmail}</strong><small>{copy.booking.appointmentDetails}</small></p><b>{copy.booking.demoSent}</b></div><div><span>◉</span><p><strong>{copy.booking.astrologerWhatsapp}</strong><small>{copy.booking.instantAlert}</small></p><b>{copy.booking.demoSent}</b></div></div>
                <div className="join-card"><div><small>{copy.booking.privateRoom}</small><strong>jyotir.video/{bookingId.toLowerCase()}</strong><span>{copy.booking.availableBefore}</span></div><button onClick={() => { setBookingOpen(false); setRoomOpen(true); }}>{copy.booking.openDemo} ↗</button></div>
                <button className="view-console" onClick={() => { setBookingOpen(false); setStudioOpen(true); }}>{copy.booking.seeConsole}</button>
              </div>
            )}
          </section>
        </div>
      )}

      {studioOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setStudioOpen(false)}>
          <aside className="studio-panel" role="dialog" aria-modal="true" aria-labelledby="studio-title" onMouseDown={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setStudioOpen(false)} aria-label={copy.studio.close}>×</button><p className="eyebrow"><span /> {copy.studio.eyebrow}</p><h2 id="studio-title">{copy.studio.title}</h2>
            {confirmed ? <><div className="studio-alert"><span>✓</span><div><strong>{copy.studio.newBooking}</strong><p>{copy.studio.notificationReady}</p></div></div><div className="client-card"><div className="client-initial">{form.name ? form.name.charAt(0).toUpperCase() : "C"}</div><div><small>{bookingId}</small><h3>{form.name || copy.studio.client}</h3><p>{selectedPackageCopy.name} · {selectedPackage.minutes} {copy.booking.min}</p></div><b>{form.time}<small>{form.date}</small></b></div><div className="client-details"><div><span>{copy.studio.birthDetails}</span><strong>{[form.birthDate, form.birthTime].filter(Boolean).join(" · ") || copy.studio.notProvided}</strong><small>{form.birthPlace}</small></div><div><span>{copy.studio.clientQuestion}</span><p>{form.question}</p></div></div><button className="open-room-button" onClick={() => { setStudioOpen(false); setRoomOpen(true); }}>{copy.studio.openRoom} <span>→</span></button></> : <div className="empty-studio"><span>☾</span><h3>{copy.studio.emptyTitle}</h3><p>{copy.studio.emptyText}</p><button onClick={() => { setStudioOpen(false); setBookingOpen(true); }}>{copy.studio.create}</button></div>}
          </aside>
        </div>
      )}

      {roomOpen && (
        <div className="room-shell" role="dialog" aria-modal="true" aria-label={copy.room.aria}>
          <header><div className="room-brand"><span>✦</span> JYOTIR VIDEO</div><div className="room-status"><i /> {copy.room.privateRoom} · {bookingId || copy.room.demo}</div><button onClick={() => { if (recording) endCall(); setRoomOpen(false); }}>{copy.room.leave} ×</button></header>
          <div className="room-main">
            <div className="video-stage">
              <video ref={videoRef} autoPlay muted playsInline />
              {!cameraReady && !callEnded && <div className="camera-placeholder"><span>▣</span><h2>{copy.room.ready}</h2><p>{copy.room.enableText}</p><button onClick={enableCamera}>{copy.room.enable}</button></div>}
              {callEnded && <div className="camera-placeholder ended"><span>✓</span><h2>{copy.room.complete}</h2><p>{copy.room.completeText}</p>{downloadUrl && <a href={downloadUrl} download={`${bookingId || "jyotir"}-recording.webm`}>{copy.room.download}</a>}<button onClick={() => { setCallEnded(false); setConsent(false); }}>{copy.room.return}</button></div>}
              {cameraReady && <><div className="astrologer-tile"><img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=320&q=85" alt="Acharya Aarav" /><span>Acharya Aarav</span></div><div className="participant-label">{form.name || copy.room.you}</div></>}
              {recording && <div className="recording-pill"><i /> REC {minutes}:{seconds}</div>}
            </div>
            <aside className="room-sidebar"><p className="eyebrow"><span /> {copy.room.details}</p><h2>{selectedPackageCopy.name}</h2><div className="room-detail"><span>{copy.room.duration}</span><strong>{selectedPackage.minutes} {copy.packages.minutes}</strong></div><div className="room-detail"><span>{copy.room.clientQuestion}</span><p>{form.question || copy.room.questionFallback}</p></div><div className="consent-box"><label><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>{copy.room.consent}</span></label><small>{copy.room.consentHelp}</small></div>{!recording && !callEnded && <button className="record-button" disabled={!cameraReady || !consent} onClick={startRecording}><span>●</span> {copy.room.start}</button>}{recording && <button className="end-call-button" onClick={endCall}>{copy.room.end}</button>}{callEnded && <button className="record-button" onClick={() => setRoomOpen(false)}>{copy.room.close}</button>}<div className="room-safety">⌾ {copy.room.safety}</div></aside>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status"><span>✦</span>{toast}</div>}
      {confirmed && !bookingOpen && !roomOpen && <div className="demo-dock"><span>✓ {copy.booking.booking} {bookingId}</span><button onClick={() => setRoomOpen(true)}>{copy.demo.openRoom}</button><button onClick={resetDemo}>{copy.demo.reset}</button></div>}
    </main>
  );
}
