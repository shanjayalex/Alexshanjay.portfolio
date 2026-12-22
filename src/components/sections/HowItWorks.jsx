import { useEffect, useState } from "react";
import { FiClock, FiCreditCard, FiUploadCloud } from "react-icons/fi";
import { process, profile, remote, sections } from "../../data/content";
import MetaRow from "../ui/MetaRow";
import Tray from "../ui/Tray";

// Sri Lanka is UTC+5:30 all year (no daylight saving).
const LK_OFFSET_MIN = 330;

// "09:00" Sri Lanka time → that moment, shown in the visitor's own time zone.
function inVisitorZone(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  const now = new Date();
  const utc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h, m) - LK_OFFSET_MIN * 60000;
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(utc));
}

function useVisitorTimes() {
  const [times, setTimes] = useState(null);
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const fmt = (timeZone) => new Intl.DateTimeFormat(undefined, { timeZone, hour: "numeric", minute: "2-digit" }).format(new Date());
    setTimes({
      zone: zone.replaceAll("_", " "),
      mine: fmt("Asia/Colombo"),
      yours: fmt(zone),
      hours: remote.replyHours ? `${inVisitorZone(remote.replyHours.from)} – ${inVisitorZone(remote.replyHours.to)}` : null,
    });
  }, []);
  return times;
}

function Remote() {
  const times = useVisitorTimes();
  const items = [
    {
      icon: FiUploadCloud,
      title: "Send your footage",
      text: `Share a link from ${remote.fileTransfer.join(", ").replace(/, ([^,]*)$/, " or $1")}. Raw footage is fine.`,
    },
    {
      icon: FiClock,
      title: "Time zone",
      text: times
        ? `I work from Sri Lanka (GMT+5:30). It is ${times.mine} here and ${times.yours} where you are.${
            times.hours ? ` I reply between ${times.hours} your time${remote.replyHours.days ? `, ${remote.replyHours.days}` : ""}.` : ` ${profile.replyTime}.`
          }`
        : `I work from Sri Lanka (GMT+5:30). ${profile.replyTime}.`,
    },
    // Payment methods appear once they are filled in (content.js → remote.payments).
    remote.payments.length > 0 && {
      icon: FiCreditCard,
      title: "Payment",
      text: `I accept ${remote.payments.join(", ").replace(/, ([^,]*)$/, " and $1")}. A 50% advance books your slot.`,
    },
  ].filter(Boolean);

  return (
    <div className="mt-12 md:mt-16">
      <h3 className="card-title text-[clamp(1.4rem,2.4vw,2rem)]">Working from another country</h3>
      <ul className={`mt-5 grid gap-3 sm:gap-4 ${items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-4 rounded-[18px] border border-ink/15 p-5">
            <Icon className="mt-1 h-6 w-6 shrink-0 text-orange-deep" aria-hidden="true" />
            <div>
              <p className="font-bold text-ink">{title}</p>
              <p className="mt-1 text-[15px]">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HowItWorks() {
  const copy = sections.process;
  return (
    <section id="process" className="relative px-[var(--gutter)] py-16 md:py-24" aria-labelledby="process-h">
      <div className="mx-auto max-w-[1600px]">
        <MetaRow left={copy.meta[0]} right={copy.meta[1]} />
        <h2 id="process-h" className="card-title mt-8 text-[clamp(2rem,4.6vw,3.8rem)] md:mt-10">
          {copy.title}
        </h2>
        <Tray className="mt-8 md:mt-10">
          <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {process.map((step, i) => (
              <li key={step.title} className="paper-card flex flex-col p-5 md:p-6">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-orange font-mono text-lg font-bold text-ink" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="card-title mt-4 text-xl">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-[15px]">{step.text}</p>
              </li>
            ))}
          </ol>
        </Tray>
        <Remote />
      </div>
    </section>
  );
}
