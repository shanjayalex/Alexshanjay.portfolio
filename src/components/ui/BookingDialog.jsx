import { useEffect, useId, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiCheck, FiGlobe, FiMail, FiX } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { booking, profile } from "../../data/content";
import { TEAM_PLANS, usd } from "../../data/pricing.ts";
import { formReady, mailtoUrl, sendForm, whatsappUrl } from "../../lib/quote";
import { lockScroll, unlockScroll } from "../../lib/scroll";
import { track } from "../../lib/track";

// Calling codes for the phone field. Most common client countries first.
const CODES = [
  ["US", "🇺🇸", "+1"], ["GB", "🇬🇧", "+44"], ["CA", "🇨🇦", "+1"], ["AU", "🇦🇺", "+61"], ["AE", "🇦🇪", "+971"],
  ["IN", "🇮🇳", "+91"], ["LK", "🇱🇰", "+94"], ["SG", "🇸🇬", "+65"], ["DE", "🇩🇪", "+49"], ["FR", "🇫🇷", "+33"],
  ["NL", "🇳🇱", "+31"], ["IE", "🇮🇪", "+353"], ["NZ", "🇳🇿", "+64"], ["SA", "🇸🇦", "+966"], ["QA", "🇶🇦", "+974"],
  ["MY", "🇲🇾", "+60"], ["ZA", "🇿🇦", "+27"], ["ES", "🇪🇸", "+34"], ["IT", "🇮🇹", "+39"], ["SE", "🇸🇪", "+46"],
  ["CH", "🇨🇭", "+41"], ["NO", "🇳🇴", "+47"], ["DK", "🇩🇰", "+45"], ["BR", "🇧🇷", "+55"], ["MX", "🇲🇽", "+52"],
  ["PH", "🇵🇭", "+63"], ["PK", "🇵🇰", "+92"], ["BD", "🇧🇩", "+880"], ["NG", "🇳🇬", "+234"], ["KE", "🇰🇪", "+254"],
];

const EMPTY = { first: "", last: "", email: "", country: "GB", phone: "", socials: "", note: "" };
const STEPS = ["What do you need?", "What's your monthly budget?", "Where can I reach you?"];
const input = "w-full rounded-2xl border bg-paper-2 px-4 py-3.5 text-[17px] text-ink outline-none transition-colors placeholder:text-ink-2/50 focus:border-ink focus:ring-4 focus:ring-orange/25";

function message(needs, budget, d, pkg) {
  const code = CODES.find((c) => c[0] === d.country)?.[2] ?? "";
  return [
    `Hi ${profile.name.split(" ")[0]}, I'd like to start a project.`,
    "",
    ...(pkg ? [`Package: ${pkg.name} (${usd(pkg.price)}/month)`] : []),
    `I need: ${needs.join(", ")}`,
    `Budget: ${budget}`,
    "",
    `Name: ${[d.first, d.last].filter(Boolean).join(" ")}`,
    `Email: ${d.email}`,
    ...(d.phone ? [`Phone: ${code} ${d.phone}`] : []),
    ...(d.socials ? [`Socials: ${d.socials}`] : []),
    ...(d.note ? ["", d.note] : []),
  ].join("\n");
}

// "Start a project" popup. Opens from any link to #book (or [data-book]) on
// any page, and when a page loads with #book in the URL.
export default function BookingDialog() {
  const ref = useRef(null);
  const uid = useId();
  const [step, setStep] = useState(0);
  const [needs, setNeeds] = useState([]);
  const [budget, setBudget] = useState("");
  const [d, setD] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | fallback
  const [trap, setTrap] = useState("");
  const [pkg, setPkg] = useState(null);

  function open() {
    const dlg = ref.current;
    if (!dlg || dlg.open) return;
    dlg.showModal();
    // Start on the question, not on the Close button.
    dlg.querySelector("[data-step-heading]")?.focus({ preventScroll: true });
    lockScroll();
    track("booking_opened", { page: location.pathname });
  }

  useEffect(() => {
    // Guess the phone country from the browser language (e.g. en-AU → AU).
    const region = navigator.language?.split("-")[1]?.toUpperCase();
    if (region && CODES.some((c) => c[0] === region)) setD((x) => ({ ...x, country: region }));

    const onClick = (e) => {
      const t = e.target.closest?.('a[href$="#book"], [data-book]');
      if (!t) return;
      e.preventDefault();
      // A package card: skip to the details step with everything filled in.
      const chosen = TEAM_PLANS.find((p) => p.id === t.dataset.bookPackage) ?? null;
      setPkg(chosen);
      if (chosen) {
        setNeeds(chosen.needs);
        setBudget(chosen.price >= 5000 ? "$5,000+ a month" : "$3,000 – $5,000 a month");
        setStep(2);
        setStatus("idle");
      }
      open();
    };
    document.addEventListener("click", onClick);
    if (location.hash === "#book") open();
    return () => document.removeEventListener("click", onClick);
  }, []);

  function close() {
    ref.current?.close();
  }

  function onClose() {
    unlockScroll();
    if (location.hash === "#book") history.replaceState(null, "", location.pathname + location.search);
    if (status === "sent") {
      setStep(0);
      setNeeds([]);
      setBudget("");
      setPkg(null);
      setD((x) => ({ ...EMPTY, country: x.country }));
      setStatus("idle");
    }
  }

  // Move focus to the new step's heading so screen readers announce it.
  useEffect(() => {
    ref.current?.querySelector("[data-step-heading]")?.focus({ preventScroll: true });
  }, [step, status]);

  const set = (k) => (e) => {
    setD((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const toggle = (n) => setNeeds((x) => (x.includes(n) ? x.filter((y) => y !== n) : [...x, n]));
  const text = () => message(needs, budget, d, pkg);
  const subject = () => (pkg ? `Package request: ${pkg.name} (${usd(pkg.price)}/month)` : `New project: ${needs.join(", ")} · ${budget}`);

  function next() {
    if (step === 0 && !needs.length) return setErrors({ step: "Pick at least one." });
    if (step === 1 && !budget) return setErrors({ step: "Pick one." });
    setErrors({});
    setStep((s) => s + 1);
  }

  function validate() {
    const e = {};
    if (!d.first.trim()) e.first = "Add your first name.";
    if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) e.email = "Add an email I can reply to.";
    if (d.phone && !/^[\d\s()-]{5,}$/.test(d.phone)) e.phone = "Numbers only, without the country code.";
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) ref.current?.querySelector(`#${CSS.escape(`${uid}-${first}`)}`)?.focus();
    return !first;
  }

  async function submit(e) {
    e.preventDefault();
    if (!validate()) return;
    if (!formReady()) {
      setStatus("fallback");
      return;
    }
    setStatus("sending");
    const res = await sendForm({
      subject: subject(),
      text: text(),
      honeypot: trap,
      from: "alexshanjay.live booking",
      details: { name: `${d.first} ${d.last}`.trim(), email: d.email, country: d.country, link: d.socials },
    });
    if (res.ok) {
      track("booking_sent", { method: "email", budget });
      setStatus("sent");
    } else setStatus("fallback");
  }

  function sendWhatsApp() {
    if (!validate()) return;
    track("booking_sent", { method: "whatsapp", budget });
    window.open(whatsappUrl(text()), "_blank", "noopener");
  }

  const field = (k) => ({
    id: `${uid}-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined,
    className: `${input} ${errors[k] ? "border-[#b3261e]" : "border-ink/15"}`,
  });
  const err = (k) => errors[k] && <p id={`${uid}-${k}-err`} className="mt-1.5 text-[14px] font-medium text-[#b3261e]">{errors[k]}</p>;
  const label = "mb-1.5 block text-[15px] font-semibold text-ink-2";

  const done = status === "sent" || status === "fallback";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && close()}
      aria-labelledby={`${uid}-h`}
      className="booking m-auto max-h-[calc(100dvh-24px)] w-[min(640px,calc(100vw-24px))] overflow-y-auto rounded-[28px] bg-paper-2 p-0 text-ink shadow-2xl backdrop:bg-ink/55 backdrop:backdrop-blur-sm"
    >
      <div className="p-5 sm:p-9">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => (done ? setStatus("idle") : setStep((s) => s - 1))}
            className={`grid h-11 w-11 place-items-center rounded-full bg-ink/5 transition-colors hover:bg-ink/10 ${step === 0 && !done ? "invisible" : ""}`}
            aria-label="Back"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <ol className="flex flex-1 justify-center gap-2" aria-label={`Step ${Math.min(step + 1, 3)} of 3`}>
            {STEPS.map((s, i) => (
              <li key={s} className={`h-1.5 w-14 rounded-full transition-colors sm:w-20 ${i <= step ? "bg-ink" : "bg-ink/10"}`} />
            ))}
          </ol>
          <button type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-full bg-ink/5 transition-colors hover:bg-ink/10" aria-label="Close">
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {status === "sent" ? (
          <div className="py-8 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange text-ink">
              <FiCheck className="h-7 w-7" />
            </span>
            <h2 id={`${uid}-h`} data-step-heading tabIndex={-1} className="card-title mt-5 text-[clamp(1.8rem,4vw,2.6rem)] focus:outline-none">
              Thanks, {d.first}!
            </h2>
            <p className="mt-2 text-lg text-ink-2">I've got your message and I'll reply by email. {profile.replyTime}.</p>
          </div>
        ) : status === "fallback" ? (
          <div className="py-6">
            <h2 id={`${uid}-h`} data-step-heading tabIndex={-1} className="card-title text-[clamp(1.7rem,4vw,2.4rem)] focus:outline-none">
              Send it your way
            </h2>
            <p className="mt-2 text-lg text-ink-2">The form couldn't send right now. Everything you typed is ready to go: pick one.</p>
            <div className="mt-6 flex flex-col gap-3">
              <a href={whatsappUrl(text())} target="_blank" rel="noreferrer" onClick={() => track("booking_sent", { method: "whatsapp", budget })} className="pill pill-orange min-h-[52px] justify-center">
                <FaWhatsapp className="h-5 w-5" /> Send on WhatsApp
              </a>
              <a href={mailtoUrl(text(), subject())} onClick={() => track("booking_sent", { method: "mailto", budget })} className="pill pill-outline min-h-[52px] justify-center">
                <FiMail className="h-5 w-5" /> Open in my email app
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={step === 2 ? submit : (e) => (e.preventDefault(), next())} noValidate className="pt-7">
            {step === 0 && <p className="mono-label mb-2">Let's build your content team</p>}
            <h2 id={`${uid}-h`} data-step-heading tabIndex={-1} className="card-title text-[clamp(1.8rem,4.4vw,2.7rem)] focus:outline-none">
              {STEPS[step]}
            </h2>
            <p className="mt-2 text-[17px] text-ink-2">
              {["Pick everything that fits.", "So I can suggest the right plan.", "I only use this to reply to you. No spam."][step]}
            </p>

            {step === 0 && (
              <fieldset className="mt-6">
                <legend className="sr-only">What do you need?</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {booking.needs.map((n) => (
                    <label key={n} className="booking-choice">
                      <input type="checkbox" className="peer sr-only" checked={needs.includes(n)} onChange={() => toggle(n)} />
                      <span className="booking-box" aria-hidden="true">
                        <FiCheck />
                      </span>
                      <span>{n}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 1 && (
              <fieldset className="mt-6">
                <legend className="sr-only">Monthly budget</legend>
                <div className="grid gap-3">
                  {booking.budgets.map((b) => (
                    <label key={b} className="booking-choice">
                      <input type="radio" name={`${uid}-budget`} className="peer sr-only" checked={budget === b} onChange={() => setBudget(b)} />
                      <span className="booking-box is-round" aria-hidden="true">
                        <FiCheck />
                      </span>
                      <span>{b}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 2 && pkg && (
              <p className="mt-5 inline-flex flex-wrap items-center gap-2 rounded-full bg-orange/20 px-4 py-2 text-[15px] font-semibold text-ink">
                Package: {pkg.name} · {usd(pkg.price)}/month
              </p>
            )}

            {step === 2 && (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${uid}-first`} className={label}>
                    First name
                  </label>
                  <input {...field("first")} value={d.first} onChange={set("first")} autoComplete="given-name" placeholder="Sam" />
                  {err("first")}
                </div>
                <div>
                  <label htmlFor={`${uid}-last`} className={label}>
                    Last name <span className="font-normal">(optional)</span>
                  </label>
                  <input {...field("last")} value={d.last} onChange={set("last")} autoComplete="family-name" placeholder="Rivera" />
                </div>
                <div>
                  <label htmlFor={`${uid}-email`} className={label}>
                    Email
                  </label>
                  <input {...field("email")} type="email" value={d.email} onChange={set("email")} autoComplete="email" inputMode="email" placeholder="sam@brand.com" />
                  {err("email")}
                </div>
                <div>
                  <label htmlFor={`${uid}-phone`} className={label}>
                    Phone <span className="font-normal">(optional)</span>
                  </label>
                  <div className="flex gap-2">
                    <select aria-label="Country code" value={d.country} onChange={set("country")} className={`${input.replace("w-full ", "")} w-[7.25rem] shrink-0 border-ink/15 px-3`}>
                      {CODES.map(([iso, flag, code]) => (
                        <option key={iso} value={iso}>
                          {flag} {code}
                        </option>
                      ))}
                    </select>
                    <input {...field("phone")} className={`${field("phone").className} min-w-0`} type="tel" value={d.phone} onChange={set("phone")} autoComplete="tel-national" inputMode="tel" placeholder="Phone number" />
                  </div>
                  {err("phone")}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${uid}-socials`} className={label}>
                    Your socials or website <span className="font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <FiGlobe className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-2" aria-hidden="true" />
                    <input {...field("socials")} value={d.socials} onChange={set("socials")} className={`${field("socials").className} pl-12`} placeholder="instagram.com/yourbrand or @handle" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${uid}-note`} className={label}>
                    Anything else? <span className="font-normal">(optional)</span>
                  </label>
                  <textarea {...field("note")} rows={3} value={d.note} onChange={set("note")} placeholder="What are the videos about? Any deadline?" />
                </div>
                <input type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" aria-hidden="true" name="botcheck" />
              </div>
            )}

            {errors.step && (
              <p role="alert" className="mt-4 text-[15px] font-medium text-[#b3261e]">
                {errors.step}
              </p>
            )}

            <button type="submit" disabled={status === "sending"} className="booking-go mt-7">
              <span>{step < 2 ? "Continue" : status === "sending" ? "Sending…" : "Send"}</span>
              <span className="booking-go-icon" aria-hidden="true">
                <FiArrowRight className="h-5 w-5" />
              </span>
            </button>
            {step === 2 && (
              <button type="button" onClick={sendWhatsApp} className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 font-semibold text-ink underline decoration-orange decoration-2 underline-offset-4">
                <FaWhatsapp className="h-5 w-5" /> Or send it on WhatsApp
              </button>
            )}
            <p className="mt-4 text-center text-[14px] text-ink-2">No spam. Your details come straight to me, {profile.name}.</p>
          </form>
        )}
      </div>
    </dialog>
  );
}
