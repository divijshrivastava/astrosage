"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type SessionPackage = {
  id: string;
  name: string;
  minutes: number;
  price: number;
  description: string;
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
    name: "Clarity call",
    minutes: 15,
    price: 799,
    description: "One focused question and clear, practical guidance.",
  },
  {
    id: "deep-dive",
    name: "Deep dive",
    minutes: 30,
    price: 1399,
    description: "Explore a situation, its timing, and your next steps.",
    featured: true,
  },
  {
    id: "full-reading",
    name: "Full reading",
    minutes: 60,
    price: 2499,
    description: "A complete chart-led consultation across life areas.",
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

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function Home() {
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

  useEffect(() => {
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
      notify("Booking confirmed. Demo notifications prepared for client and astrologer.");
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
      notify("Camera access was not granted. You can try again from browser settings.");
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
    notify("Call closed and recording finalized.");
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
    <main>
      <div className="notice-bar">
        <span>✦</span> Private one-to-one video consultations with Acharya Aarav
        <button onClick={() => document.getElementById("packages")?.scrollIntoView({ behavior: "smooth" })}>Book now →</button>
      </div>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="Jyotir home">
          <span className="brand-mark">✦</span><span>JYOTIR</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a><a href="#packages">Sessions</a><a href="#journey">How it works</a><a href="#reviews">Reviews</a>
        </nav>
        <div className="header-actions">
          <button className="studio-link" onClick={() => setStudioOpen(true)}>Astrologer console</button>
          <button className="header-book" onClick={() => setBookingOpen(true)}>Book a video call</button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span /> PRIVATE VIDEO ASTROLOGY</p>
          <h1>One astrologer.<br />One honest<br /><em>conversation.</em></h1>
          <p className="hero-text">Book a focused video consultation with Acharya Aarav Sharma. Share what is on your mind, understand the timing around it, and leave with grounded advice.</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => setBookingOpen(true)}>Book your call <span>↗</span></button>
            <a href="#about">Meet your astrologer <span>↓</span></a>
          </div>
          <div className="hero-assurance"><div><strong>4.96 ★</strong><span>1,840 consultations</span></div><div><strong>14 years</strong><span>Vedic practice</span></div><div><strong>100%</strong><span>private & recorded</span></div></div>
        </div>

        <div className="hero-profile">
          <div className="celestial-ring ring-one" /><div className="celestial-ring ring-two" />
          <div className="profile-card">
            <div className="profile-photo"><img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=90" alt="Acharya Aarav Sharma" /><span><i /> Available this week</span></div>
            <div className="profile-info"><p>YOUR ASTROLOGER</p><h2>Acharya Aarav Sharma</h2><span>Vedic astrology · Kundli · Career & relationships</span><div><b>Hindi</b><b>English</b><b>Punjabi</b></div></div>
          </div>
          <div className="floating-card secure-card"><span>⌾</span><div><strong>Private & secure</strong><small>Recorded with consent</small></div></div>
          <div className="floating-card rating-card"><strong>4.96</strong><span>★★★★★</span><small>from verified clients</small></div>
        </div>
      </section>

      <section className="trust-strip">
        <div><span>01</span><p><strong>Choose a time</strong>Live availability, no back-and-forth.</p></div>
        <div><span>02</span><p><strong>Pay securely</strong>Your slot is held after payment.</p></div>
        <div><span>03</span><p><strong>Join by link</strong>Email and WhatsApp reminders included.</p></div>
        <div><span>04</span><p><strong>Talk privately</strong>A timed, recorded video consultation.</p></div>
      </section>

      <section className="about-section" id="about">
        <div className="about-portrait"><img src="https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=900&q=85" alt="Acharya Aarav in consultation" /><div className="experience-seal"><strong>14</strong><span>YEARS OF<br />PRACTICE</span></div></div>
        <div className="about-copy"><p className="eyebrow"><span /> A GROUNDED APPROACH</p><h2>Advice you can use,<br />not fear you carry.</h2><p>Acharya Aarav combines traditional Vedic chart reading with a calm, practical consultation style. There are no dramatic predictions and no pressure to buy remedies—just context, timing, and a clearer way forward.</p><blockquote>“A chart should give you agency. It should never make you feel smaller than your circumstances.”</blockquote><div className="specialties"><span>Birth chart</span><span>Career timing</span><span>Marriage</span><span>Family</span><span>Business</span><span>Life transitions</span></div></div>
      </section>

      <section className="packages-section" id="packages">
        <div className="section-heading centered"><p className="eyebrow light"><span /> CHOOSE YOUR SESSION</p><h2>Time for what matters.</h2><p>Every session is a live one-to-one video call with Acharya Aarav. Pick the depth that fits your question.</p></div>
        <div className="package-grid">
          {packages.map((item) => (
            <article className={item.featured ? "package-card featured" : "package-card"} key={item.id}>
              {item.featured && <span className="popular">MOST CHOSEN</span>}
              <p>{item.name.toUpperCase()}</p><h3>{item.minutes}<span>minutes</span></h3><div className="package-price">{formatMoney(item.price)}</div><p className="package-description">{item.description}</p>
              <ul><li><i>✓</i> Live private video call</li><li><i>✓</i> Consultation recording</li><li><i>✓</i> Email & WhatsApp reminders</li></ul>
              <button onClick={() => choosePackage(item.id)}>Choose {item.minutes} minutes <span>→</span></button>
            </article>
          ))}
        </div>
        <p className="package-note">All prices include taxes · Secure demo checkout · Reschedule up to 6 hours before your call</p>
      </section>

      <section className="journey-section" id="journey">
        <div className="journey-title"><p className="eyebrow"><span /> YOUR CONSULTATION JOURNEY</p><h2>From booking<br />to guidance.</h2><p>Everything is designed to feel simple, calm, and clear for both you and your astrologer.</p></div>
        <div className="journey-steps">
          <article><span>01</span><div>⌁</div><h3>Book & pay</h3><p>Choose a package and time, then share only the details needed for your reading.</p></article>
          <article><span>02</span><div>✉</div><h3>Receive your link</h3><p>You and Acharya Aarav receive the confirmed appointment by email and WhatsApp.</p></article>
          <article><span>03</span><div>▣</div><h3>Join the video call</h3><p>Open the private link from any device. Recording begins only after consent.</p></article>
          <article><span>04</span><div>✦</div><h3>Leave with clarity</h3><p>Your astrologer shares practical advice, closes the call, and finalizes the recording.</p></article>
        </div>
      </section>

      <section className="review-section" id="reviews">
        <p className="eyebrow"><span /> CLIENT NOTE</p><blockquote>“The 30-minute call gave me more clarity than weeks of overthinking. Aarav was direct, kind, and surprisingly practical.”</blockquote><div className="review-person"><div>RM</div><p><strong>Rhea M.</strong><span>Mumbai · Deep dive session</span></p><b>★★★★★</b></div>
      </section>

      <section className="final-cta"><p className="eyebrow light"><span /> YOUR QUESTION DESERVES TIME</p><h2>Ready for a private<br />conversation?</h2><p>Book a focused video call with Acharya Aarav.</p><button className="primary-button" onClick={() => setBookingOpen(true)}>See available times <span>↗</span></button></section>

      <footer><a className="brand" href="#top"><span className="brand-mark">✦</span><span>JYOTIR</span></a><p>Private video astrology with Acharya Aarav Sharma.</p><div><a href="#about">About</a><a href="#packages">Sessions</a><a href="#journey">Process</a><button onClick={() => setStudioOpen(true)}>Astrologer console</button></div><small>© 2026 Jyotir · Astrology is offered for guidance and reflection.</small></footer>

      {bookingOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setBookingOpen(false)}>
          <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label="Close booking" onClick={() => setBookingOpen(false)}>×</button>
            <div className="booking-progress"><span className={step >= 1 ? "active" : ""}>1</span><i /><span className={step >= 2 ? "active" : ""}>2</span><i /><span className={step >= 3 ? "active" : ""}>3</span><i /><span className={step >= 4 ? "active" : ""}>✓</span></div>

            {step === 1 && (
              <form onSubmit={submitDetails} className="booking-step">
                <p className="eyebrow"><span /> STEP 1 OF 3</p><h2 id="booking-title">Tell us a little about you.</h2><p className="step-lede">These details help Acharya Aarav prepare your chart before the call.</p>
                <div className="selected-package"><div><small>YOUR SESSION</small><strong>{selectedPackage.name} · {selectedPackage.minutes} min</strong></div><b>{formatMoney(selectedPackage.price)}</b><button type="button" onClick={() => { setBookingOpen(false); document.getElementById("packages")?.scrollIntoView({ behavior: "smooth" }); }}>Change</button></div>
                <div className="form-grid"><label><span>Full name</span><input required value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Your name" /></label><label><span>Email</span><input required type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="you@example.com" /></label><label><span>WhatsApp number</span><input required type="tel" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="+91 98765 43210" /></label><label><span>Birth place</span><input required value={form.birthPlace} onChange={(e) => updateField("birthPlace", e.target.value)} placeholder="City, country" /></label><label><span>Date of birth · optional</span><input type="date" value={form.birthDate} onChange={(e) => updateField("birthDate", e.target.value)} /></label><label><span>Time of birth · optional</span><input type="time" value={form.birthTime} onChange={(e) => updateField("birthTime", e.target.value)} /></label></div>
                <label className="wide-field"><span>What would you like guidance on?</span><textarea required rows={3} value={form.question} onChange={(e) => updateField("question", e.target.value)} placeholder="Share the situation or question you want to discuss..." /></label>
                <button className="continue-button" type="submit">Choose date & time <span>→</span></button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={submitSchedule} className="booking-step">
                <p className="eyebrow"><span /> STEP 2 OF 3</p><h2 id="booking-title">Choose your time.</h2><p className="step-lede">Times are shown in India Standard Time. Your slot is held for 10 minutes.</p>
                <label className="date-field"><span>Consultation date</span><input required min={minDate} type="date" value={form.date} onChange={(e) => updateField("date", e.target.value)} /></label>
                <div className="time-label">AVAILABLE TIMES</div><div className="time-grid">{timeSlots.map((time) => <button type="button" className={form.time === time ? "selected" : ""} key={time} onClick={() => { updateField("time", time); if (!form.date) updateField("date", minDate); }}>{time}</button>)}</div>
                <div className="modal-actions"><button type="button" className="back-button" onClick={() => setStep(1)}>← Back</button><button className="continue-button" disabled={!form.time || !form.date} type="submit">Review & pay <span>→</span></button></div>
              </form>
            )}

            {step === 3 && (
              <div className="booking-step">
                <p className="eyebrow"><span /> STEP 3 OF 3</p><h2 id="booking-title">Review your booking.</h2><p className="step-lede">This demo confirms the full flow without collecting card information or charging money.</p>
                <div className="checkout-summary"><div><span>Consultation</span><strong>{selectedPackage.name} · {selectedPackage.minutes} minutes</strong></div><div><span>Date & time</span><strong>{form.date} at {form.time} IST</strong></div><div><span>With</span><strong>Acharya Aarav Sharma</strong></div><div className="total"><span>Total</span><strong>{formatMoney(selectedPackage.price)}</strong></div></div>
                <div className="demo-payment"><span>⌾</span><div><strong>Secure demo checkout</strong><p>No card details are requested and no money will be charged.</p></div></div>
                <div className="modal-actions"><button className="back-button" onClick={() => setStep(2)}>← Back</button><button className="pay-button" disabled={paying} onClick={completeDemoPayment}>{paying ? "Confirming…" : `Pay ${formatMoney(selectedPackage.price)} securely`} <span>→</span></button></div>
              </div>
            )}

            {step === 4 && confirmed && (
              <div className="booking-step confirmation-step">
                <div className="success-mark">✓</div><p className="eyebrow"><span /> BOOKING CONFIRMED</p><h2 id="booking-title">Your time is reserved.</h2><p className="step-lede">Booking <strong>{bookingId}</strong> · {form.date} at {form.time} IST</p>
                <div className="notification-grid"><div><span>✉</span><p><strong>Client email</strong><small>{form.email || "Email queued"}</small></p><b>Demo sent</b></div><div><span>◉</span><p><strong>Client WhatsApp</strong><small>{form.phone || "Message queued"}</small></p><b>Demo sent</b></div><div><span>✉</span><p><strong>Astrologer email</strong><small>Appointment & client details</small></p><b>Demo sent</b></div><div><span>◉</span><p><strong>Astrologer WhatsApp</strong><small>Instant booking alert</small></p><b>Demo sent</b></div></div>
                <div className="join-card"><div><small>PRIVATE VIDEO ROOM</small><strong>jyotir.video/{bookingId.toLowerCase()}</strong><span>Available 10 minutes before the call</span></div><button onClick={() => { setBookingOpen(false); setRoomOpen(true); }}>Open demo room ↗</button></div>
                <button className="view-console" onClick={() => { setBookingOpen(false); setStudioOpen(true); }}>See the astrologer notification view</button>
              </div>
            )}
          </section>
        </div>
      )}

      {studioOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setStudioOpen(false)}>
          <aside className="studio-panel" role="dialog" aria-modal="true" aria-labelledby="studio-title" onMouseDown={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setStudioOpen(false)} aria-label="Close console">×</button><p className="eyebrow"><span /> ASTROLOGER CONSOLE · DEMO</p><h2 id="studio-title">Today’s consultation.</h2>
            {confirmed ? <><div className="studio-alert"><span>✓</span><div><strong>New demo booking</strong><p>Email and WhatsApp notifications are ready for production delivery.</p></div></div><div className="client-card"><div className="client-initial">{form.name ? form.name.charAt(0).toUpperCase() : "C"}</div><div><small>{bookingId}</small><h3>{form.name || "Client"}</h3><p>{selectedPackage.name} · {selectedPackage.minutes} min</p></div><b>{form.time}<small>{form.date}</small></b></div><div className="client-details"><div><span>BIRTH DETAILS</span><strong>{[form.birthDate, form.birthTime].filter(Boolean).join(" · ") || "Not provided"}</strong><small>{form.birthPlace}</small></div><div><span>CLIENT QUESTION</span><p>{form.question}</p></div></div><button className="open-room-button" onClick={() => { setStudioOpen(false); setRoomOpen(true); }}>Open video room <span>→</span></button></> : <div className="empty-studio"><span>☾</span><h3>No booking yet</h3><p>Complete the client booking flow to see the paid appointment and notifications here.</p><button onClick={() => { setStudioOpen(false); setBookingOpen(true); }}>Create demo booking</button></div>}
          </aside>
        </div>
      )}

      {roomOpen && (
        <div className="room-shell" role="dialog" aria-modal="true" aria-label="Private video consultation room">
          <header><div className="room-brand"><span>✦</span> JYOTIR VIDEO</div><div className="room-status"><i /> Private room · {bookingId || "Demo"}</div><button onClick={() => { if (recording) endCall(); setRoomOpen(false); }}>Leave room ×</button></header>
          <div className="room-main">
            <div className="video-stage">
              <video ref={videoRef} autoPlay muted playsInline />
              {!cameraReady && !callEnded && <div className="camera-placeholder"><span>▣</span><h2>Ready for your consultation?</h2><p>Enable your camera and microphone when you are comfortable.</p><button onClick={enableCamera}>Enable camera & microphone</button></div>}
              {callEnded && <div className="camera-placeholder ended"><span>✓</span><h2>Consultation complete</h2><p>The recording has been finalized locally for this demo.</p>{downloadUrl && <a href={downloadUrl} download={`${bookingId || "jyotir"}-recording.webm`}>Download recording</a>}<button onClick={() => { setCallEnded(false); setConsent(false); }}>Return to room</button></div>}
              {cameraReady && <><div className="astrologer-tile"><img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=320&q=85" alt="Acharya Aarav" /><span>Acharya Aarav</span></div><div className="participant-label">{form.name || "You"}</div></>}
              {recording && <div className="recording-pill"><i /> REC {minutes}:{seconds}</div>}
            </div>
            <aside className="room-sidebar"><p className="eyebrow"><span /> SESSION DETAILS</p><h2>{selectedPackage.name}</h2><div className="room-detail"><span>DURATION</span><strong>{selectedPackage.minutes} minutes</strong></div><div className="room-detail"><span>CLIENT QUESTION</span><p>{form.question || "Your consultation question will appear here."}</p></div><div className="consent-box"><label><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>I consent to this consultation being recorded.</span></label><small>Recording must be agreed to by both participants. The production version stores it securely in the cloud.</small></div>{!recording && !callEnded && <button className="record-button" disabled={!cameraReady || !consent} onClick={startRecording}><span>●</span> Start call & recording</button>}{recording && <button className="end-call-button" onClick={endCall}>End call & save recording</button>}{callEnded && <button className="record-button" onClick={() => setRoomOpen(false)}>Close consultation</button>}<div className="room-safety">⌾ Encrypted room · Recording consent logged</div></aside>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status"><span>✦</span>{toast}</div>}
      {confirmed && !bookingOpen && !roomOpen && <div className="demo-dock"><span>✓ Booking {bookingId}</span><button onClick={() => setRoomOpen(true)}>Open video room</button><button onClick={resetDemo}>Reset demo</button></div>}
    </main>
  );
}
