import { WaIcon } from "./WaIcon";

/** الزر العائم — href يُمرَّر من الـ layout عبر getSiteConfig() + buildWaLink(). */
export function WhatsAppFab({ href }: { href: string }) {
  return (
    <a className="fab" href={href} target="_blank" rel="noopener noreferrer" aria-label="واتساب">
      <WaIcon />
    </a>
  );
}
