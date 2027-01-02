"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, MapPin, Search, Menu, X, ChevronDown, ClipboardList } from "lucide-react";
import { WaIcon } from "./WaIcon";
import { CatalogTree } from "./CatalogTree";
import { useRfq } from "./RfqContext";
import { site as defaults, buildWaLink } from "@/lib/site";
import { sanitizePhoneHref } from "@/lib/sanitize";
import type { SiteConfig } from "@/lib/cms";

function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header({ site = defaults }: { site?: SiteConfig }) {
  const waHref = buildWaLink(site.whatsapp, site.waDefaultMessage);
  const telHref = sanitizePhoneHref(site.phone);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { items: rfqItems, setDrawerOpen } = useRfq();

  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(false);
  }

  return (
    <header className="hdr">
      {/* Desktop utility bar (hidden on small mobile to keep sticky header <= 72px) */}
      <div className="topbar">
        <div className="wrap">
          <span className="topbar__tagline">{site.tagline}</span>
          <span className="topbar__contact">
            <a href={`tel:${telHref}`}>
              <Phone aria-hidden="true" />{" "}
              <bdi className="num" dir="ltr">
                {site.phoneDisplay}
              </bdi>
            </a>
            <span className="sep">·</span>
            <span className="topbar__loc">
              <MapPin aria-hidden="true" /> {site.location}
            </span>
          </span>
        </div>
      </div>

      {/* Main bar */}
      <div className="wrap hdr__main">
        <Link className="hdr__logo" href="/" aria-label={site.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/lockup_horizontal.png" alt={site.name} />
        </Link>

        <nav className="hdr__nav" aria-label="التنقل الرئيسي">
          <Link href="/" className={isActive("/", pathname) ? "on" : ""}>
            الرئيسية
          </Link>
          <div className="hdr__hasmenu">
            <Link
              href="/systems"
              className={isActive("/systems", pathname) ? "on" : ""}
            >
              الأنظمة <ChevronDown aria-hidden="true" className="caret" />
            </Link>
            <div className="megapanel">
              <CatalogTree />
            </div>
          </div>
          <Link
            href="/brands"
            className={isActive("/brands", pathname) ? "on" : ""}
          >
            العلامات
          </Link>
          <Link href="/distribution" className={isActive("/distribution", pathname) ? "on" : ""}>
            التوزيع
          </Link>
          <Link href="/showroom" className={isActive("/showroom", pathname) ? "on" : ""}>
            المعرض
          </Link>
          <Link href="/blog" className={isActive("/blog", pathname) ? "on" : ""}>
            المدونة
          </Link>
          <Link href="/contact" className={isActive("/contact", pathname) ? "on" : ""}>
            تواصل معنا
          </Link>
        </nav>

        <div className="hdr__actions">
          <form className="hdr__search" action="/systems" method="get" role="search">
            <Search aria-hidden="true" />
            <input
              name="q"
              type="search"
              placeholder="ابحث عن نظام أو قطر أو مصنّع…"
              aria-label="ابحث في الأنظمة الهندسية"
            />
          </form>

          {rfqItems.length > 0 && (
            <button
              type="button"
              className="hdr__rfqbtn"
              onClick={() => setDrawerOpen(true)}
              aria-label={`فتح حقيبة المقايسات (${rfqItems.length} بنود)`}
            >
              <ClipboardList aria-hidden="true" />
              <span className="num">{rfqItems.length}</span>
            </button>
          )}

          <a
            className="btn btn--wa btn--sm hdr__wa"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WaIcon /> واتساب
          </a>

          <button
            type="button"
            className="hdr__burger"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div className={`mmenu${open ? " on" : ""}`}>
        <div className="mmenu__in">
          <form className="mmenu__search" action="/systems" method="get" role="search">
            <Search aria-hidden="true" />
            <input
              name="q"
              type="search"
              placeholder="ابحث عن نظام أو قطر (مثال: ماسورة نصار)…"
              aria-label="ابحث في الأنظمة الهندسية"
            />
          </form>

          <Link href="/" className={isActive("/", pathname) ? "on" : ""}>
            الرئيسية
          </Link>
          <Link href="/systems" className={isActive("/systems", pathname) ? "on" : ""}>
            دليل الأنظمة الهندسية (14)
          </Link>
          <Link href="/brands" className={isActive("/brands", pathname) ? "on" : ""}>
            العلامات التجارية
          </Link>
          <Link href="/distribution" className={isActive("/distribution", pathname) ? "on" : ""}>
            التوزيع والجملة
          </Link>
          <Link href="/showroom" className={isActive("/showroom", pathname) ? "on" : ""}>
            المعرض
          </Link>
          <Link href="/blog" className={isActive("/blog", pathname) ? "on" : ""}>
            المدونة
          </Link>
          <Link href="/about" className={isActive("/about", pathname) ? "on" : ""}>
            عن الشركة
          </Link>
          <Link href="/faq" className={isActive("/faq", pathname) ? "on" : ""}>
            الأسئلة الشائعة
          </Link>
          <Link href="/contact" className={isActive("/contact", pathname) ? "on" : ""}>
            تواصل معنا
          </Link>

          <div className="mmenu__contact">
            <a href={`tel:${telHref}`}>
              <Phone aria-hidden="true" />{" "}
              <bdi className="num" dir="ltr">
                {site.phoneDisplay}
              </bdi>
            </a>
            <span>
              <MapPin aria-hidden="true" /> {site.location}
            </span>
          </div>

          <div className="mmenu__cats">
            <CatalogTree />
          </div>
        </div>
      </div>
    </header>
  );
}
