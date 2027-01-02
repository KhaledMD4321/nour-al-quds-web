import Link from "next/link";
import { Phone } from "lucide-react";
import { WaIcon } from "@/components/WaIcon";
import { getSiteConfig } from "@/lib/cms";
import { buildWaLink } from "@/lib/site";
import { sanitizePhoneHref } from "@/lib/sanitize";

export default async function NotFound() {
  const cfg = await getSiteConfig();
  const waHref = buildWaLink(cfg.whatsapp, cfg.waDefaultMessage);
  const telHref = sanitizePhoneHref(cfg.phone);

  return (
    <main id="main" className="flex-1 wrap">
      <div className="empty" style={{ padding: "100px 20px" }}>
        <h3>الصفحة غير موجودة</h3>
        <p>ربما تغيّر الرابط أو أن الصفحة لم تعد متاحة.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="btn btn--navy" href="/">
            العودة للرئيسية
          </Link>
          <a className="btn btn--wa" href={waHref} target="_blank" rel="noopener noreferrer">
            <WaIcon /> تواصل عبر واتساب
          </a>
          {telHref && (
            <a className="btn btn--outline" href={`tel:${telHref}`}>
              <Phone aria-hidden="true" />{" "}
              <bdi className="num" dir="ltr">
                {cfg.phoneDisplay}
              </bdi>
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
