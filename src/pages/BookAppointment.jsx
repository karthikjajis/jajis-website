import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle, ChevronLeft, Clock, MapPin, Phone, Search } from "lucide-react";
import { API } from "../config/api";
import { btn, eyebrow } from "../components/ui";

// Salon appointment booking, live from Zenoti (through our server).
// Steps: salon -> service -> your details + date (mobile proven with a WhatsApp code) -> time -> booked.

const inr = (v) => (v ? `₹${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` : "");
const mins = (m) => (!m ? "" : m >= 60 ? `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`);
const errText = (e, fallback) => {
  const d = e?.response?.data;
  if (!d) return e?.code === "ECONNABORTED" ? "That took too long. Please try again." : fallback;
  if (typeof d.detail === "string") return d.detail;
  const first = Object.values(d).find((v) => typeof v === "string" || Array.isArray(v));
  return Array.isArray(first) ? first[0] : first || fallback;
};
const fieldErrors = (e) => {
  const d = e?.response?.data;
  return d && typeof d === "object" && !d.detail ? d : {};
};

// Dates are handled as plain "YYYY-MM-DD" strings in India time, so the salon's day is what people see.
const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400e3).toISOString().slice(0, 10);
const dayLabel = (d) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const longDate = (d) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const timeLabel = (t) => {
  const [h, m] = t.slice(11, 16).split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
const hourOf = (t) => Number(t.slice(11, 13));

const STEPS = ["Salon", "Service", "Details", "Time"];

export default function BookAppointment() {
  const [params] = useSearchParams();
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState(null); // null = loading, false = booking off
  const [centers, setCenters] = useState([]);
  const [center, setCenter] = useState(null);
  const [services, setServices] = useState(null);
  const [service, setService] = useState(null);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ first_name: "", last_name: "", phone: "", email: "", guest_gender: "", therapist_gender: 0, date: todayIST() });
  const [stylists, setStylists] = useState(null); // null = loading
  const [stylist, setStylist] = useState("any"); // "any" | "g1" (male) | "g2" (female) | a stylist id
  const [errors, setErrors] = useState({});
  const [booking, setBooking] = useState(null); // {ref, date, slots, next_available_day}
  const [slot, setSlot] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);
  const [codeFor, setCodeFor] = useState(""); // the mobile number a WhatsApp code was sent to
  const [code, setCode] = useState("");
  const [resendIn, setResendIn] = useState(0);

  // salons
  useEffect(() => {
    let alive = true;
    API.get("/booking/status/")
      .then((r) => {
        if (!alive) return;
        if (!r.data.configured) return setStatus(false);
        return API.get("/booking/centers/").then((c) => {
          if (!alive) return;
          const list = c.data.centers || [];
          setCenters(list);
          setStatus(true);
          const want = (params.get("salon") || "").toLowerCase();
          const pre = want && list.find((x) => x.id === want || (x.name || "").toLowerCase().includes(want));
          if (pre) chooseCenter(pre);
          else if (list.length === 1) chooseCenter(list[0]);
        });
      })
      .catch((e) => alive && (setStatus(e?.response?.status === 503 ? false : true), setError(errText(e, "Could not load the salons."))));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function chooseService(s) {
    setService(s);
    setStep(2);
    setError("");
    setStylist("any");
    setStylists(null);
    API.get(`/booking/centers/${center.id}/services/${s.id}/stylists/`)
      .then((r) => setStylists(r.data.stylists || []))
      .catch(() => setStylists([]));
  }
  const stylistName = stylist === "g1" ? "Any male stylist" : stylist === "g2" ? "Any female stylist"
    : (stylists || []).find((t) => t.id === stylist)?.name || "Any stylist";

  function chooseCenter(c) {
    setCenter(c);
    setService(null);
    setServices(null);
    setBooking(null);
    setError("");
    setStep(1);
    API.get(`/booking/centers/${c.id}/services/`)
      .then((r) => setServices(r.data.services || []))
      .catch((e) => { setServices([]); setError(errText(e, "Could not load the services.")); });
  }

  const grouped = useMemo(() => {
    const s = (q || "").trim().toLowerCase();
    const list = (services || []).filter((x) => !s || x.name.toLowerCase().includes(s) || (x.category || "").toLowerCase().includes(s));
    const g = new Map();
    for (const x of list) g.set(x.category || "Services", [...(g.get(x.category || "Services") || []), x]);
    return [...g.entries()];
  }, [services, q]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const phoneDigits = form.phone.replace(/\D/g, "").replace(/^(91|0)(?=[6-9]\d{9}$)/, "");
  const codeSent = Boolean(codeFor) && codeFor === phoneDigits;

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  // Sends the 6-digit WhatsApp code. Returns true when the number is already verified (no code needed).
  async function sendCode() {
    setError("");
    setErrors({});
    const r = await API.post("/booking/code/", { phone: phoneDigits, first_name: form.first_name }, { timeout: 30000 });
    if (r.data?.verified) return true;
    setCodeFor(phoneDigits);
    setCode("");
    setResendIn(45);
    return false;
  }

  async function findTimes(e) {
    e?.preventDefault();
    setErrors({});
    setError("");
    const errs = {};
    if (!form.first_name.trim()) errs.first_name = "Please enter your name.";
    if (!form.guest_gender) errs.guest_gender = "Please choose one.";
    const digits = phoneDigits;
    if (!/^[6-9]\d{9}$/.test(digits)) errs.phone = "Please enter a valid 10-digit mobile number.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Please enter a valid email.";
    if (codeSent && !/^\d{6}$/.test(code)) errs.code = "Please enter the 6-digit code from WhatsApp.";
    if (Object.keys(errs).length) return setErrors(errs);
    setBusy(true);
    try {
      if (!codeSent) {
        const verified = await sendCode();
        if (!verified) return; // show the code box; the customer types the code and presses the button again
      }
      const who = stylist === "g1" ? { therapist_gender: 1 } : stylist === "g2" ? { therapist_gender: 2 }
        : stylist !== "any" ? { therapist_gender: 0, therapist_id: stylist } : { therapist_gender: 0 };
      const r = await API.post("/booking/start/", { ...form, ...who, phone: digits, code, center_id: center.id, service_id: service.id }, { timeout: 45000 });
      setBooking(r.data);
      setSlot("");
      setStep(3);
    } catch (err) {
      setErrors(fieldErrors(err));
      setError(errText(err, "Could not check availability. Please try again."));
    } finally { setBusy(false); }
  }

  async function changeDate(d) {
    if (!booking || d === booking.date) return;
    setBusy(true);
    setError("");
    setSlot("");
    try {
      const r = await API.post(`/booking/${booking.ref}/date/`, { date: d }, { timeout: 45000 });
      setBooking(r.data);
      setForm((f) => ({ ...f, date: d }));
    } catch (err) {
      setError(errText(err, "Could not check that date."));
    } finally { setBusy(false); }
  }

  async function confirm() {
    if (!slot) return setError("Please choose a time.");
    setBusy(true);
    setError("");
    try {
      const r = await API.post(`/booking/${booking.ref}/confirm/`, { slot_time: slot, notes }, { timeout: 45000 });
      setDone(r.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(errText(err, "Could not book that time. Please choose another."));
      // the slot may have gone: refresh the list for the same date
      try {
        const r = await API.post(`/booking/${booking.ref}/date/`, { date: booking.date }, { timeout: 45000 });
        setBooking(r.data);
      } catch { /* keep the old list */ }
    } finally { setBusy(false); }
  }

  const dates = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(todayIST(), i)), []);
  const slotGroups = useMemo(() => {
    const s = booking?.slots || [];
    return [
      ["Morning", s.filter((t) => hourOf(t) < 12)],
      ["Afternoon", s.filter((t) => hourOf(t) >= 12 && hourOf(t) < 17)],
      ["Evening", s.filter((t) => hourOf(t) >= 17)],
    ].filter(([, l]) => l.length);
  }, [booking]);

  const input = "w-full border border-gray-300 px-4 py-3 focus:outline-none focus:border-black bg-white";
  const label = "block text-[0.75rem] tracking-[0.14em] uppercase text-gray-600 mb-2";

  // ------------------------------------------------------------------ booked
  if (done) {
    return (
      <section className="bg-white pt-32 md:pt-40 pb-16 md:pb-24 px-6">
        <div className="max-w-xl mx-auto text-center">
          <CheckCircle className="mx-auto" size={56} strokeWidth={1.25} />
          <p className={`${eyebrow} mt-6`}>Appointment booked</p>
          <h1 className="text-3xl md:text-5xl mt-3">See you soon, {form.first_name.trim()}</h1>
          <div className="mt-10 border border-gray-200 text-left divide-y divide-gray-200">
            <Row k="Salon" v={done.center} />
            <Row k="Service" v={[done.service, mins(done.duration)].filter(Boolean).join(" · ")} />
            {done.stylist ? <Row k="Stylist" v={done.stylist} /> : null}
            <Row k="Date" v={longDate(done.date)} />
            <Row k="Time" v={done.slot_time ? timeLabel(done.slot_time) : ""} />
            {done.price ? <Row k="Price" v={`From ${inr(done.price)} (pay at the salon)`} /> : null}
          </div>
          <Disclaimer className="mt-6 text-left" />
          <p className="mt-6 text-gray-600 text-sm">
            The salon will send a confirmation to {done.phone ? `+91 ${done.phone}` : "your phone"}. To change or cancel, please call the salon.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className={btn.solid}>Back to home</Link>
            <Link to="/products" className={btn.outline}>Shop products</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white pt-32 md:pt-40 pb-16 md:pb-24 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center">
          <p className={eyebrow}>Jaji's salons</p>
          <h1 className="text-3xl md:text-5xl mt-3">Book an appointment</h1>
          <p className="mt-4 text-gray-600">Choose your salon, service, stylist and a time in the next 7 days. Pay at the salon. Times and prices are confirmed by the salon.</p>
        </div>

        {status !== false && (
          <ol className="mt-10 grid grid-cols-4 text-center text-[0.7rem] tracking-[0.14em] uppercase" aria-label="Booking steps">
            {STEPS.map((s, i) => (
              <li key={s} className={`pb-3 border-b-2 ${i <= step ? "border-black text-black" : "border-gray-200 text-gray-400"}`}>
                <button type="button" disabled={i > step || busy} onClick={() => setStep(i)} className="disabled:cursor-default">
                  {i + 1}. {s}
                </button>
              </li>
            ))}
          </ol>
        )}

        {error && <p role="alert" className="mt-6 border border-red-200 bg-red-50 text-red-800 px-4 py-3 text-sm">{error}</p>}

        {/* ---------------- booking switched off */}
        {status === false && (
          <div className="mt-12 border border-gray-200 p-8 text-center">
            <p className="text-lg">Online booking is coming soon.</p>
            <p className="mt-2 text-gray-600">Until then, please call or WhatsApp your nearest salon to book.</p>
            <Link to="/salons" className={`${btn.solid} mt-6`}>Find a salon</Link>
          </div>
        )}

        {status === null && !error && (
          <div className="mt-10 space-y-3 animate-pulse" aria-label="Loading">
            <div className="h-20 bg-gray-100" /><div className="h-20 bg-gray-100" /><div className="h-20 bg-gray-100" />
          </div>
        )}

        {/* ---------------- 1. salon */}
        {status && step === 0 && (
          <div className="mt-10 grid sm:grid-cols-2 gap-4">
            {centers.map((c) => (
              <div key={c.id}
                className={`border hover:border-black transition-colors flex flex-col ${center?.id === c.id ? "border-black" : "border-gray-200"}`}>
                <button type="button" onClick={() => chooseCenter(c)} className="text-left tracking-normal p-5 pb-3 flex-1">
                  <p className="text-lg">{c.name}</p>
                  {c.address && <p className="mt-2 text-[0.95rem] text-gray-600 leading-relaxed flex gap-2"><MapPin size={16} className="shrink-0 mt-0.5" />{c.address}</p>}
                </button>
                {(c.phone || c.map_url) && (
                  <div className="px-5 pb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600">
                    {c.phone && <a href={`tel:${String(c.phone).replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-black"><Phone size={14} />{c.phone}</a>}
                    {c.map_url && <a href={c.map_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-black">Get directions</a>}
                  </div>
                )}
              </div>
            ))}
            {!centers.length && status && <p className="text-gray-600">No salons are taking online bookings right now. Please call the salon.</p>}
          </div>
        )}

        {/* ---------------- 2. service */}
        {step === 1 && center && (
          <div className="mt-10">
            <Back onClick={() => setStep(0)}>{center.name}</Back>
            <div className="relative mt-4">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search services — haircut, facial, bridal…"
                className={`${input} pl-11`} aria-label="Search services" />
            </div>
            {services === null && <div className="mt-6 space-y-3 animate-pulse"><div className="h-14 bg-gray-100" /><div className="h-14 bg-gray-100" /><div className="h-14 bg-gray-100" /></div>}
            {services && !services.length && <p className="mt-6 text-gray-600">This salon has no services open for online booking yet. Please call the salon.</p>}
            {services && !!services.length && !grouped.length && <p className="mt-6 text-gray-600">No services match “{q}”.</p>}
            {grouped.map(([cat, list]) => (
              <div key={cat} className="mt-8">
                <h2 className={eyebrow}>{cat}</h2>
                <ul className="mt-3 divide-y divide-gray-200 border-y border-gray-200">
                  {list.map((s) => (
                    <li key={s.id}>
                      <button type="button" onClick={() => chooseService(s)}
                        className={`w-full text-left tracking-normal flex justify-between gap-4 py-4 px-2 hover:bg-gray-50 ${service?.id === s.id ? "bg-gray-50" : ""}`}>
                        <span>
                          <span className="block text-[1.05rem] md:text-lg font-medium leading-snug">{s.name}</span>
                          {s.description ? <span className="block text-[0.95rem] md:text-base text-gray-600 leading-relaxed mt-1">{s.description}</span> : null}
                          {s.duration ? <span className="text-[0.95rem] text-gray-600 inline-flex items-center gap-1.5 mt-1.5"><Clock size={16} />{mins(s.duration)}</span> : null}
                        </span>
                        <span className="shrink-0 text-right text-[1.05rem] md:text-lg font-medium whitespace-nowrap">{s.price ? <><span className="text-sm font-normal text-gray-600">from </span>{inr(s.price)}</> : null}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* ---------------- 3. details */}
        {step === 2 && service && (
          <form onSubmit={findTimes} className="mt-10" noValidate>
            <Back onClick={() => setStep(1)}>{service.name}{service.price ? ` · ${inr(service.price)}` : ""} at {center.name}</Back>
            <div className="mt-6">
              <span className={label}>Choose your stylist</span>
              {stylists === null
                ? <div className="mt-2 flex gap-2 animate-pulse">{[1, 2, 3].map((i) => <div key={i} className="h-11 w-32 bg-gray-100" />)}</div>
                : (
                  <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Choose your stylist">
                    {[["any", "Any stylist"], ["g2", "Any female stylist"], ["g1", "Any male stylist"], ...stylists.map((t) => [t.id, t.name])].map(([v, l]) => (
                      <button key={v} type="button" role="radio" aria-checked={stylist === v} onClick={() => setStylist(v)}
                        className={`px-4 py-2.5 border text-sm ${stylist === v ? "bg-black text-white border-black" : "border-gray-300 hover:border-black"}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                )}
              {stylists && stylist !== "any" && !stylist.startsWith("g") && (
                <p className="mt-2 text-xs text-gray-500">You'll only see times when {stylistName} is free.</p>
              )}
            </div>
            <div className="mt-6 grid sm:grid-cols-2 gap-5">
              <Field label="First name *" error={errors.first_name} cls={label}>
                <input className={input} value={form.first_name} onChange={set("first_name")} autoComplete="given-name" required />
              </Field>
              <Field label="Last name" error={errors.last_name} cls={label}>
                <input className={input} value={form.last_name} onChange={set("last_name")} autoComplete="family-name" />
              </Field>
              <Field label="You are *" error={errors.guest_gender} cls={label}>
                <div className="flex gap-3">
                  {[["female", "Female"], ["male", "Male"]].map(([v, t]) => (
                    <button key={v} type="button" onClick={() => setForm((f) => ({ ...f, guest_gender: v }))} aria-pressed={form.guest_gender === v}
                      className={`flex-1 border px-4 py-3 tracking-wide ${form.guest_gender === v ? "bg-black text-white border-black" : "border-gray-300 hover:border-black"}`}>{t}</button>
                  ))}
                </div>
              </Field>
              <Field label="Mobile number *" error={errors.phone} cls={label}>
                <div className="flex">
                  <span className="border border-r-0 border-gray-300 px-3 py-3 bg-gray-50 text-gray-600">+91</span>
                  <input className={input} value={form.phone} onChange={set("phone")} inputMode="numeric" autoComplete="tel-national" maxLength={18} required />
                </div>
              </Field>
              <Field label="Email (optional)" error={errors.email} cls={label}>
                <input className={input} type="email" value={form.email} onChange={set("email")} autoComplete="email" />
              </Field>
              <Field label="Date *" error={errors.date} cls={label}>
                <input className={input} type="date" value={form.date} min={todayIST()} max={addDays(todayIST(), 6)} onChange={set("date")} required />
              </Field>
            </div>
            {codeSent && (
              <div className="mt-8 border border-gray-200 p-5">
                <p className="text-sm text-gray-700">
                  We sent a 6-digit code on WhatsApp to <span className="font-medium">+91 {codeFor}</span>. It works for 10 minutes.
                </p>
                <Field label="WhatsApp code *" error={errors.code} cls={`${label} mt-4`}>
                  <input className={`${input} tracking-[0.5em] text-lg max-w-[14rem]`} value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus placeholder="••••••" />
                </Field>
                <button type="button" disabled={busy || resendIn > 0}
                  onClick={async () => { setBusy(true); try { await sendCode(); } catch (err) { setError(errText(err, "Could not send the code. Please try again.")); } finally { setBusy(false); } }}
                  className="mt-3 text-sm underline underline-offset-4 disabled:no-underline disabled:text-gray-400">
                  {resendIn > 0 ? `Send a new code in ${resendIn}s` : "Send a new code"}
                </button>
              </div>
            )}
            <button type="submit" disabled={busy} className={`${btn.solid} mt-8 w-full sm:w-auto disabled:opacity-60`}>
              {busy ? (codeSent ? "Checking times…" : "Sending code…") : codeSent ? "Verify and see times" : "Send WhatsApp code"}
            </button>
            {!codeSent && <p className="mt-3 text-xs text-gray-500">We'll send a code on WhatsApp to confirm your mobile number.</p>}
          </form>
        )}

        {/* ---------------- 4. time */}
        {step === 3 && booking && (
          <div className="mt-10">
            <Back onClick={() => setStep(2)}>{service.name} at {center.name}</Back>
            <div className="mt-6 flex gap-2 overflow-x-auto pb-2 -mx-1 px-1" role="group" aria-label="Choose a date">
              {dates.map((d) => (
                <button key={d} type="button" disabled={busy} onClick={() => changeDate(d)}
                  className={`shrink-0 px-4 py-3 border text-sm ${d === booking.date ? "bg-black text-white border-black" : "border-gray-300 hover:border-black"}`}>
                  {dayLabel(d)}
                </button>
              ))}
            </div>
            <p className="mt-4 text-gray-600">{longDate(booking.date)}</p>

            {busy && <div className="mt-6 grid grid-cols-3 sm:grid-cols-5 gap-2 animate-pulse">{Array.from({ length: 10 }, (_, i) => <div key={i} className="h-12 bg-gray-100" />)}</div>}

            {!busy && !booking.slots.length && (
              <div className="mt-6 border border-gray-200 p-6">
                <p>No free times on this day.</p>
                {booking.next_available_day && booking.next_available_day !== booking.date && (
                  <button type="button" onClick={() => changeDate(booking.next_available_day)} className={`${btn.outline} mt-4`}>
                    Next free day: {dayLabel(booking.next_available_day)}
                  </button>
                )}
              </div>
            )}

            {!busy && slotGroups.map(([name, list]) => (
              <div key={name} className="mt-6">
                <h2 className={eyebrow}>{name}</h2>
                <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {list.map((t) => (
                    <button key={t} type="button" onClick={() => { setSlot(t); setError(""); }}
                      className={`py-3 border text-sm ${slot === t ? "bg-black text-white border-black" : "border-gray-300 hover:border-black"}`}>
                      {timeLabel(t)}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {!!booking.slots.length && (
              <div className="mt-8">
                <label className={label} htmlFor="notes">Anything we should know? (optional)</label>
                <textarea id="notes" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className={input} />
                <div className="mt-6 border border-gray-200 divide-y divide-gray-200">
                  <Row k="Salon" v={center.name} />
                  <Row k="Service" v={[service.name, mins(service.duration)].filter(Boolean).join(" · ")} />
                  <Row k="Stylist" v={stylistName} />
                  <Row k="When" v={slot ? `${dayLabel(booking.date)}, ${timeLabel(slot)}` : "Choose a time"} />
                  {service.price ? <Row k="Price" v={`From ${inr(service.price)} · pay at the salon`} /> : null}
                </div>
                <Disclaimer className="mt-6" />
                <button type="button" onClick={confirm} disabled={busy || !slot} className={`${btn.solid} mt-6 w-full sm:w-auto disabled:opacity-60`}>
                  {busy ? "Booking…" : "Confirm appointment"}
                </button>
                <p className="mt-3 text-xs text-gray-500">By confirming, you agree to the note above.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function Disclaimer({ className = "" }) {
  return (
    <div className={`border-l-2 border-black bg-gray-50 px-5 py-4 text-sm text-gray-700 leading-relaxed ${className}`} role="note">
      <p className="text-[0.7rem] tracking-[0.16em] uppercase text-black mb-2">Please note</p>
      <ul className="space-y-1.5 list-disc pl-4">
        <li>Booked times are our best estimate. During busy hours, your service may start a little later than the booked time.</li>
        <li>
          Stylist availability can change due to schedules, leave or unforeseen situations. If your chosen stylist is not
          available, the salon will offer another stylist of the same skill or a different time.
        </li>
        <li>Please arrive 10 minutes early. Late arrivals may be moved to the next available slot.</li>
        <li>
          Prices shown are starting prices. The final amount may vary depending on the service, stylist level, hair length
          and type, and any products or add-ons used.
        </li>
        <li>If your time needs to change, the salon will contact you before your visit.</li>
      </ul>
    </div>
  );
}

function Back({ onClick, children }) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <button type="button" onClick={onClick} className="inline-flex items-center gap-1 underline underline-offset-4">
        <ChevronLeft size={16} /> Back
      </button>
      <span className="text-gray-600 truncate">{children}</span>
    </div>
  );
}

function Field({ label, error, cls, children }) {
  return (
    <div>
      <span className={cls}>{label}</span>
      {children}
      {error && <p className="mt-1 text-sm text-red-700">{Array.isArray(error) ? error[0] : error}</p>}
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="flex justify-between gap-4 px-5 py-3 text-sm">
      <span className="text-gray-600">{k}</span>
      <span className="text-right">{v}</span>
    </div>
  );
}
