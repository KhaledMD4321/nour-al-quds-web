import Link from "next/link";
import { MapPin, Phone, Clock, Truck } from "lucide-react";
import { WaIcon } from "./WaIcon";
import { BRANDS_ORDERED, brandCanonicalHref } from "@/lib/brands";
import { getSiteConfig } from "@/lib/cms";
import { buildWaLink } from "@/lib/site";
import { sanitizePhoneHref } from "@/lib/sanitize";

const COMPANY_LINKS = [
  { label: "دليل الأنظمة الهندسية", href: "/systems" },
  { label: "عن نور القدس", href: "/about" },
  { label: "العلامات التجارية", href: "/brands" },
  { label: "التوزيع والجملة", href: "/distribution" },
  { label: "المعرض", href: "/showroom" },
  { label: "المدونة", href: "/blog" },
  { label: "الأسئلة الشائعة", href: "/faq" },
  { label: "تواصل معنا", href: "/contact" },
];

export async function Footer() {
  const site = await getSiteConfig();
  const waHref = buildWaLink(site.whatsapp, site.waDefaultMessage);
  const telHref = sanitizePhoneHref(site.phone);

  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr__in">
          <div className="ftr__logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/lockup_stacked_reversed.png" alt={site.name} />
            <p>{site.description}</p>
          </div>

          <div>
            <h4>الأنظمة والمصنّعون</h4>
            <ul>
              {BRANDS_ORDERED.map((b) => (
                <li key={b.slug}>
                  <Link href={brandCanonicalHref(b.slug)}>
                    {b.isExclusive ? b.badge : b.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/systems?stage=تأسيس">أنظمة التأسيس (12)</Link>
              </li>
              <li>
                <Link href="/systems?stage=تشطيب">أنظمة التشطيب (2)</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>الشركة</h4>
            <ul>
              {COMPANY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>تواصل معنا</h4>
            <ul>
              <li>
                <span className="ftr__row">
                  <MapPin aria-hidden="true" /> {site.location}
                </span>
              </li>
              <li>
                <span className="ftr__row">
                  <Truck aria-hidden="true" /> {site.shipping}
                </span>
              </li>
              <li>
                <a className="ftr__row" href={`tel:${telHref}`}>
                  <Phone aria-hidden="true" />{" "}
                  <bdi className="num" dir="ltr">
                    {site.phoneDisplay}
                  </bdi>
                </a>
              </li>
              <li>
                <span className="ftr__row">
                  <Clock aria-hidden="true" /> {site.hours}
                </span>
              </li>
            </ul>
            <a
              className="btn btn--wa btn--full btn--sm"
              style={{ marginTop: 14 }}
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WaIcon /> تواصل عبر واتساب
            </a>
          </div>
        </div>

        <div className="ftr__bot">
          <span>
            © <bdi className="num" dir="ltr">2026</bdi> {site.fullName}
          </span>
          <span>{site.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
