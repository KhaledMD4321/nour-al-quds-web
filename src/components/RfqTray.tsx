"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, ChevronUp, ChevronDown, Trash2, X } from "lucide-react";
import { useRfq } from "./RfqContext";
import { useSiteContact } from "./SiteContactProvider";
import { WaIcon } from "./WaIcon";
import { buildWaLink } from "@/lib/site";

export function RfqTray() {
  const { items, drawerOpen, setDrawerOpen, removeItem, clearAll } = useRfq();
  const contact = useSiteContact();
  const [projectNote, setProjectNote] = useState("");

  useEffect(() => {
    const active = items.length > 0;
    document.body.classList.toggle("has-rfq-tray", active);
    return () => {
      document.body.classList.remove("has-rfq-tray");
    };
  }, [items.length]);

  if (items.length === 0) return null;

  const grouped = new Map<string, { systemName: string; brandLabel: string; entries: typeof items }>();
  for (const item of items) {
    const existing = grouped.get(item.systemSlug) ?? {
      systemName: item.systemName,
      brandLabel: item.brandLabel,
      entries: [],
    };
    existing.entries.push(item);
    grouped.set(item.systemSlug, existing);
  }

  const lines: string[] = [
    `السلام عليكم، أريد عرض سعر وتوافر لطلب المقايسة التالي من ${contact.name}:`,
    "",
  ];
  let idx = 1;
  for (const group of grouped.values()) {
    lines.push(`▸ ${group.systemName} (${group.brandLabel})`);
    for (const entry of group.entries) {
      const dims = entry.diameters.length > 0 ? ` — المقاسات: ${entry.diameters.join("، ")}` : "";
      lines.push(`  ${idx}. ${entry.itemName}${dims}`);
      idx++;
    }
    lines.push("");
  }
  if (projectNote.trim()) {
    lines.push(`ملاحظات المشروع / المحافظة / الكميات: ${projectNote.trim()}`);
  }
  const waHref = buildWaLink(contact.whatsapp, lines.join("\n"));

  return (
    <div className={`rfqtray${drawerOpen ? " rfqtray--open" : ""}`} role="region" aria-label="حقيبة المقايسات">
      <div className="wrap rfqtray__in">
        <div className="rfqtray__bar">
          <button
            type="button"
            className="rfqtray__toggle"
            onClick={() => setDrawerOpen(!drawerOpen)}
            aria-expanded={drawerOpen}
          >
            <span className="rfqtray__ic">
              <ClipboardList aria-hidden="true" />
            </span>
            <span className="rfqtray__lbl">
              <b>حقيبة المقايسات (RFQ)</b>
              <span className="num">{items.length} بند مختار</span>
            </span>
            {drawerOpen ? <ChevronDown aria-hidden="true" /> : <ChevronUp aria-hidden="true" />}
          </button>

          <div className="rfqtray__actions">
            <a
              className="btn btn--wa btn--sm rfqtray__send"
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WaIcon /> إرسال عبر واتساب
            </a>
          </div>
        </div>

        {drawerOpen && (
          <div className="rfqtray__panel">
            <div className="rfqtray__list">
              {items.map((item) => (
                <div key={item.key} className="rfqtray__item">
                  <div className="rfqtray__iteminfo">
                    <Link href={`/systems/${item.systemSlug}`} className="rfqtray__sys">
                      {item.systemName}
                    </Link>
                    <b>{item.itemName}</b>
                    {item.diameters.length > 0 && (
                      <span className="rfqtray__dims">
                        <bdi className="num">
                          {item.diameters.join(" · ")}
                        </bdi>
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="rfqtray__rm"
                    onClick={() => removeItem(item.key)}
                    aria-label={`حذف ${item.itemName}`}
                  >
                    <X aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div className="rfqtray__foot">
              <label className="rfqtray__note">
                <span>اسم المشروع / المحافظة / الكميات (اختياري)</span>
                <input
                  type="text"
                  value={projectNote}
                  onChange={(e) => setProjectNote(e.target.value)}
                  placeholder="مثال: عمارة سكنية — بني سويف — تسليم خلال أسبوع"
                />
              </label>
              <div className="rfqtray__footbtns">
                <button type="button" className="btn btn--outline btn--sm" onClick={clearAll}>
                  <Trash2 aria-hidden="true" /> مسح القائمة
                </button>
                <a
                  className="btn btn--wa btn--sm"
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WaIcon /> إرسال المقايسة عبر واتساب
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
