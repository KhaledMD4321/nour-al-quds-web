"use client";

import { useEffect } from "react";
import { Phone } from "lucide-react";
import { WaIcon } from "@/components/WaIcon";
import { useSiteContact } from "@/components/SiteContactProvider";
import { buildWaLink } from "@/lib/site";
import { sanitizePhoneHref } from "@/lib/sanitize";

/**
 * حدّ الخطأ للجذر — يقرأ بيانات التواصل من SiteContactProvider المموَّل عبر
 * getSiteConfig() في RootLayout، فلا يسقط إلى رقم ثابت مهجور.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const contact = useSiteContact();
  const waHref = buildWaLink(contact.whatsapp, contact.waDefaultMessage);
  const telHref = sanitizePhoneHref(contact.phone);

  useEffect(() => {
    console.error("Catalog render error:", error);
  }, [error]);

  return (
    <main id="main" className="flex-1 wrap">
      <div className="empty" style={{ padding: "100px 20px" }}>
        <h3>حصلت مشكلة مؤقتة في تحميل البيانات</h3>
        <p>ممكن تعيد المحاولة، أو تتواصل معنا مباشرة على واتساب وهنساعدك فوراً.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn btn--navy" onClick={() => reset()}>
            إعادة المحاولة
          </button>
          <a className="btn btn--wa" href={waHref} target="_blank" rel="noopener noreferrer">
            <WaIcon /> تواصل مع {contact.name}
          </a>
          {telHref && (
            <a className="btn btn--outline" href={`tel:${telHref}`}>
              <Phone aria-hidden="true" />{" "}
              <bdi className="num" dir="ltr">
                {contact.phoneDisplay}
              </bdi>
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
