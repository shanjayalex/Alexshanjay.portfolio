import { profile } from "../../data/content";

// "Alex Shanjay" set in Archivo — the site's signature. Inherits colour.
export default function Wordmark({ className = "" }) {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <span className={`font-display font-extrabold uppercase leading-none tracking-[-0.02em] [font-stretch:115%] ${className}`}>
      {first} <span className="font-medium">{rest.join(" ")}</span>
    </span>
  );
}
