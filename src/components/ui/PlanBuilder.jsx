import { useEffect, useId, useRef, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiCheck, FiCopy, FiMail, FiMinus, FiPlus, FiX } from "react-icons/fi";
import { INCLUDED, MONTHLY_DISCOUNT, MONTHLY_MIN_VIDEOS, PRICES, SPEEDS, displayTotal, usd, YOUTUBE_LENGTHS } from "../../data/pricing.ts";
import { describe, formReady, mailtoUrl, message, sendForm, whatsappUrl } from "../../lib/quote";
import { track } from "../../lib/track";

const MAX = 60;
const EMPTY_DETAILS = { name: "", email: "", country: "", link: "", note: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Step({ n, title, hint, children, id }) {
  return (
    <fieldset id={id} className="border-t border-ink/15 pt-6 first:border-t-0 first:pt-0">
      <legend className="float-left mb-4 w-full">
        <span className="mono-label block">Step {n}</span>
        <span className="card-title mt-1 block text-[clamp(1.2rem,2vw,1.6rem)]">{title}</span>
        {hint && <span className="mt-1 block text-[15px] text-ink-2">{hint}</span>}
      </legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

// − [ 4 ] + with a real number field, so it works by keyboard and screen reader.
function Counter({ label, hint, value, onChange, price }) {
  const id = useId();
  const set = (v) => onChange(Math.min(MAX, Math.max(0, Number.isFinite(v) ? Math.floor(v) : 0)));
  return (
    <div className="flex items-center justify-between gap-4 rounded-[14px] border border-ink/10 bg-paper-2 p-3 sm:p-4">
      <div className="min-w-0">
        <label htmlFor={id} className="block font-bold text-ink">
          {label}
        </label>
        <span className="block text-[14px] text-ink-2">
          {hint}
          {price ? ` · ${usd(price)} each` : ""}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button type="button" onClick={() => set(value - 1)} disabled={value <= 0} className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-ink transition-colors hover:bg-ink hover:text-paper-2 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink" aria-label={`One less: ${label}`}>
          <FiMinus />
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min="0"
          max={MAX}
          value={value}
          onChange={(e) => set(Number(e.target.value))}
          className="h-11 w-14 rounded-[10px] border border-ink/20 bg-white text-center font-mono text-lg font-semibold text-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button type="button" onClick={() => set(value + 1)} disabled={value >= MAX} className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-ink transition-colors hover:bg-ink hover:text-paper-2 disabled:opacity-30" aria-label={`One more: ${label}`}>
          <FiPlus />
        </button>
      </div>
    </div>
  );
}

function Choice({ name, value, current, onChange, title, note }) {
  const checked = value === current;
  return (
    <label className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-[14px] border p-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange-deep sm:p-4 ${checked ? "border-ink bg-ink text-paper-2" : "border-ink/15 bg-paper-2 text-ink hover:border-ink"}`}>
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="sr-only" />
      <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${checked ? "border-orange bg-orange" : "border-ink/30"}`} aria-hidden="true">
        {checked && <FiCheck className="h-3 w-3 text-ink" strokeWidth={4} />}
      </span>
      <span>
        <span className="block font-bold">{title}</span>
        {note && <span className={`block text-[14px] ${checked ? "text-paper-2/75" : "text-ink-2"}`}>{note}</span>}
      </span>
    </label>
  );
}

function Field({ label, error, optional, children, id }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-bold text-ink">
        {label} {optional && <span className="font-normal text-ink-2">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-[14px] font-semibold text-[#b3261e]">
          {error}
        </p>
      )}
    </div>
  );
}

const input = "w-full min-h-[48px] rounded-[12px] border bg-white px-4 py-3 text-[16px] text-ink placeholder:text-mute focus:outline-2 focus:outline-orange-deep";

// The running total. Desktop: a sticky side panel. Phone: a bar fixed to the bottom.
function Summary({ selection }) {
  const { total, plan, q } = displayTotal(selection);
  const lines = describe(selection);
  const per = selection.mode === "monthly" ? "/month" : "";
  const showSaving = !plan && q.discount > 0;
  return (
    <div className="paper-card p-5 md:p-6" aria-live="polite">
      <p className="mono-label">
        <b className="font-bold text-ink">Your {plan ? `${plan.name} plan` : "plan"}</b> · {selection.mode === "monthly" ? "Monthly" : "One-off"}
      </p>
      {lines.length ? (
        <ul className="mt-3 space-y-1.5 text-[15px] text-ink">
          {lines.map((l) => (
            <li key={l} className="flex gap-2">
              <FiCheck className="mt-1 shrink-0 text-orange-deep" aria-hidden="true" /> {l}
            </li>
          ))}
          <li className="flex gap-2 text-ink-2">
            <FiCheck className="mt-1 shrink-0 text-orange-deep" aria-hidden="true" /> {SPEEDS[selection.speed].name} delivery, {SPEEDS[selection.speed].note.toLowerCase()}
          </li>
        </ul>
      ) : (
        <p className="mt-3 text-[15px]">Nothing picked yet. Add a video in step 2.</p>
      )}
      <p className="mt-4 border-t border-dashed border-ink/20 pt-3 text-[14px] text-ink-2">Included: {INCLUDED.join(", ").toLowerCase()}.</p>
      {showSaving && (
        <p className="mt-2 text-[14px] font-semibold text-ink">
          Monthly saving: {usd(Math.round(q.discount))}
          {per} ({Math.round(MONTHLY_DISCOUNT * 100)}% off)
        </p>
      )}
      {selection.mode === "monthly" && !plan && q.videos > 0 && q.videos < MONTHLY_MIN_VIDEOS && (
        <p className="mt-2 text-[14px] text-ink-2">Add {MONTHLY_MIN_VIDEOS - q.videos} more video{MONTHLY_MIN_VIDEOS - q.videos === 1 ? "" : "s"} to get 10% off monthly.</p>
      )}
      <p className="mt-4 flex items-baseline justify-between gap-3">
        <span className="font-bold text-ink">Estimate</span>
        <span className="card-title text-[2.4rem] tabular-nums">
          {usd(total)}
          <span className="text-lg text-ink-2">{per}</span>
        </span>
      </p>
      <p className="mt-1 text-[13px] leading-snug text-ink-2">Estimate. I confirm the final price after seeing your footage.</p>
    </div>
  );
}

export default function PlanBuilder({ selection, onChange, onClose, focusDetails }) {
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | fallback
  const [copied, setCopied] = useState(false);
  const honeypot = useRef("");
  const rootRef = useRef(null);
  const ids = { name: useId(), email: useId(), country: useId(), link: useId(), note: useId() };
  const set = (key) => (value) => onChange({ ...selection, [key]: value });
  const { total } = displayTotal(selection);
  const per = selection.mode === "monthly" ? "/month" : "";
  const hasItems = selection.shorts + selection.youtube + selection.ads + selection.thumbnails > 0;

  // Hide the WhatsApp button and the timeline bar while the builder is open.
  useEffect(() => {
    document.documentElement.dataset.builder = "open";
    return () => delete document.documentElement.dataset.builder;
  }, []);

  useEffect(() => {
    const target = focusDetails ? document.getElementById(ids.name) : rootRef.current?.querySelector("[data-builder-heading]");
    target?.focus({ preventScroll: true });
    (focusDetails ? document.getElementById("builder-details") : rootRef.current)?.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusDetails]);

  const shareUrl = () => (typeof window === "undefined" ? "" : window.location.href);
  const text = () => message(selection, details, shareUrl());
  const subject = () => `Plan request: ${describe(selection)[0] ?? "custom"} (${usd(total)}${per})`;

  function validate(forEmail) {
    const e = {};
    if (!hasItems) e.items = "Add at least one video or thumbnail in step 2 or 4.";
    if (forEmail) {
      if (!details.name.trim()) e.name = "Please write your name.";
      if (!EMAIL_RE.test(details.email.trim())) e.email = "Please write a valid email, like name@example.com.";
    } else if (details.email.trim() && !EMAIL_RE.test(details.email.trim())) {
      e.email = "Please check your email, like name@example.com.";
    }
    if (details.link.trim() && !/^https?:\/\/\S+\.\S+/.test(details.link.trim())) e.link = "Please paste the full link, starting with https://";
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(first === "items" ? "builder-videos" : ids[first])?.focus();
    return !first;
  }

  function sendWhatsApp() {
    if (!validate(false)) return;
    track("quote_sent", { method: "whatsapp", total });
    window.open(whatsappUrl(text()), "_blank", "noopener");
  }

  async function sendEmail(e) {
    e.preventDefault();
    if (!validate(true)) return;
    if (honeypot.current) return; // a bot filled the hidden field
    if (!formReady()) {
      setStatus("fallback");
      return;
    }
    setStatus("sending");
    const result = await sendForm({ subject: subject(), text: text(), details, honeypot: honeypot.current });
    if (result.ok) {
      track("quote_sent", { method: "email", total });
      setStatus("sent");
    } else setStatus("fallback");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const detail = (key) => ({
    id: ids[key],
    value: details[key],
    onChange: (e) => setDetails((d) => ({ ...d, [key]: e.target.value })),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${ids[key]}-err` : undefined,
    className: `${input} ${errors[key] ? "border-[#b3261e]" : "border-ink/20"}`,
  });

  return (
    <div ref={rootRef} id="builder" className="scroll-mt-[calc(var(--nav-h)+24px)] pb-24 lg:pb-0">
      <Tray>
        <div className="flex items-start justify-between gap-4 px-1 pb-4 pt-1 md:px-2">
          <h3 data-builder-heading tabIndex={-1} className="card-title text-[clamp(1.6rem,3vw,2.4rem)] !text-paper-2 focus:outline-none">
            Build your plan
          </h3>
          <button type="button" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-paper-2 text-ink transition-colors hover:bg-ink hover:text-paper-2" aria-label="Close the plan builder">
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
          <form onSubmit={sendEmail} noValidate className="paper-card space-y-6 p-4 sm:p-6 md:p-8">
            <Step n="1" title="Monthly or one-off">
              <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
                <Choice name="mode" value="monthly" current={selection.mode} onChange={set("mode")} title="Monthly" note={`10% off with ${MONTHLY_MIN_VIDEOS}+ videos a month`} />
                <Choice name="mode" value="oneoff" current={selection.mode} onChange={set("mode")} title="One-off" note="A single project" />
              </div>
            </Step>

            <Step n="2" title={`How many videos${selection.mode === "monthly" ? " a month" : ""}?`} id="builder-videos-step">
              <div id="builder-videos" tabIndex={-1} className="space-y-3 focus:outline-none" aria-describedby={errors.items ? "builder-items-err" : undefined}>
                <Counter label="Reels / Shorts" hint="Up to 60 s" value={selection.shorts} onChange={set("shorts")} />
                <Counter label="YouTube videos" hint="Up to 10 min" value={selection.youtube} onChange={set("youtube")} price={PRICES.youtube} />
                <Counter label="Ads or brand videos" hint="Up to 60 s" value={selection.ads} onChange={set("ads")} price={PRICES.ad} />
              </div>
              {errors.items && (
                <p id="builder-items-err" className="mt-2 text-[14px] font-semibold text-[#b3261e]">
                  {errors.items}
                </p>
              )}
            </Step>

            <Step n="3" title="Edit level and length">
              <div className="space-y-5">
                <div>
                  <p className="mb-2 font-bold text-ink" id="level-label">
                    Reels / Shorts edit
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby="level-label">
                    <Choice name="level" value="clean" current={selection.level} onChange={set("level")} title={`Clean · ${usd(PRICES.shortClean)}`} note="Pacing, captions, music, sound design, colour correction" />
                    <Choice name="level" value="premium" current={selection.level} onChange={set("level")} title={`Premium · ${usd(PRICES.shortPremium)}`} note="Clean + animated text, motion graphics, full colour grade" />
                  </div>
                </div>
                <div>
                  <label htmlFor="yt-length" className="mb-2 block font-bold text-ink">
                    Length of each YouTube video
                  </label>
                  <select
                    id="yt-length"
                    value={selection.youtubeExtra}
                    onChange={(e) => set("youtubeExtra")(Number(e.target.value))}
                    className={`${input} border-ink/20`}
                    disabled={!selection.youtube}
                    aria-describedby="yt-length-hint"
                  >
                    {YOUTUBE_LENGTHS.map((l) => (
                      <option key={l.extra} value={l.extra}>
                        {l.label}
                        {l.extra ? ` (+${usd(l.extra * PRICES.youtubeExtra)})` : ""}
                      </option>
                    ))}
                  </select>
                  <p id="yt-length-hint" className="mt-1.5 text-[14px] text-ink-2">
                    {selection.youtube ? `Each extra 5 finished minutes: ${usd(PRICES.youtubeExtra)}.` : "Add a YouTube video in step 2 to choose its length."}
                  </p>
                </div>
              </div>
            </Step>

            <Step n="4" title="Add-ons">
              <div className="space-y-3">
                <Counter label="Thumbnails" hint="One design each" value={selection.thumbnails} onChange={set("thumbnails")} price={PRICES.thumbnail} />
                <Counter label="Extra formats" hint="Same video in 9:16, 1:1 or 16:9" value={selection.formats} onChange={set("formats")} price={PRICES.extraFormat} />
                <Counter label="Extra revision rounds" hint="After the 2 included" value={selection.revisions} onChange={set("revisions")} price={PRICES.extraRevision} />
              </div>
            </Step>

            <Step n="5" title="Delivery speed">
              <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
                {Object.entries(SPEEDS).map(([key, s]) => (
                  <Choice key={key} name="speed" value={key} current={selection.speed} onChange={set("speed")} title={s.name} note={s.note} />
                ))}
              </div>
            </Step>

            <Step n="6" title="Your details" hint="I reply with a final price after seeing your footage." id="builder-details">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" id={ids.name} error={errors.name}>
                  <input {...detail("name")} type="text" autoComplete="name" required />
                </Field>
                <Field label="Email" id={ids.email} error={errors.email}>
                  <input {...detail("email")} type="email" autoComplete="email" inputMode="email" required />
                </Field>
                <Field label="Country" id={ids.country} optional>
                  <input {...detail("country")} type="text" autoComplete="country-name" />
                </Field>
                <Field label="Link to footage or a reference video" id={ids.link} error={errors.link} optional>
                  <input {...detail("link")} type="url" inputMode="url" placeholder="https://" />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Message" id={ids.note} optional>
                    <textarea {...detail("note")} rows={4} className={`${input} border-ink/20`} placeholder="What are the videos about? Any deadline?" />
                  </Field>
                </div>
              </div>
              {/* Spam trap: people never see or fill this. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Leave this empty
                  <input type="text" tabIndex={-1} autoComplete="off" onChange={(e) => (honeypot.current = e.target.value)} />
                </label>
              </div>

              {status === "sent" ? (
                <p role="status" className="mt-6 rounded-[14px] bg-ink p-4 font-bold text-paper-2">
                  Sent. Thank you, {details.name.split(" ")[0]}. I'll reply by email soon.
                </p>
              ) : (
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button type="button" onClick={sendWhatsApp} className="pill pill-orange">
                    <FaWhatsapp className="h-5 w-5" /> Send on WhatsApp
                  </button>
                  <button type="submit" className="pill pill-outline" disabled={status === "sending"}>
                    <FiMail /> {status === "sending" ? "Sending…" : "Send by email form"}
                  </button>
                </div>
              )}

              {status === "fallback" && (
                <div role="alert" className="mt-4 rounded-[14px] border-2 border-orange-deep bg-paper-2 p-4">
                  <p className="font-bold text-ink">{formReady() ? "The email form could not send this." : "The email form is not switched on yet."}</p>
                  <p className="mt-1 text-[15px]">Everything you typed is still here. Send it another way:</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={whatsappUrl(text())} target="_blank" rel="noreferrer" className="pill pill-orange pill-sm !min-h-[44px]" onClick={() => track("quote_sent", { method: "whatsapp", total })}>
                      <FaWhatsapp /> WhatsApp
                    </a>
                    <a href={mailtoUrl(text(), subject())} className="pill pill-outline pill-sm !min-h-[44px]" onClick={() => track("quote_sent", { method: "mailto", total })}>
                      <FiMail /> Open in my email app
                    </a>
                    <button type="button" onClick={copy} className="pill pill-outline pill-sm !min-h-[44px]">
                      <FiCopy /> {copied ? "Copied" : "Copy the message"}
                    </button>
                  </div>
                </div>
              )}
            </Step>
          </form>

          <aside className="hidden lg:block" aria-label="Your estimate">
            <div className="sticky top-[calc(var(--nav-h)+28px)]">
              <Summary selection={selection} />
            </div>
          </aside>
        </div>
      </Tray>

      {/* Phone: total fixed to the bottom while the builder is open. */}
      <div className="fixed inset-x-0 bottom-0 z-[85] border-t border-ink/15 bg-paper-2/95 px-[var(--gutter)] py-3 backdrop-blur-md lg:hidden" role="region" aria-label="Your estimate">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="mono-label block">Estimate · tap for details</span>
              <span className="card-title text-2xl tabular-nums">
                {usd(total)}
                <span className="text-base text-ink-2">{per}</span>
              </span>
            </span>
            <a href="#builder-details" className="pill pill-orange !min-h-[44px] !px-5" onClick={(e) => e.stopPropagation()}>
              Send
            </a>
          </summary>
          <div className="mt-3 max-h-[55vh] overflow-y-auto">
            <Summary selection={selection} />
          </div>
        </details>
      </div>
    </div>
  );
}

function Tray({ children }) {
  return <div className="tray p-3 sm:p-4 md:p-6">{children}</div>;
}
