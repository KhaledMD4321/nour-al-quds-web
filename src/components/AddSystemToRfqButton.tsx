"use client";

import { Check, ClipboardPlus } from "lucide-react";
import { useRfq } from "./RfqContext";

export function AddSystemToRfqButton({
  systemSlug,
  systemName,
  brandLabel,
  diameterRange,
}: {
  systemSlug: string;
  systemName: string;
  brandLabel: string;
  diameterRange: string;
}) {
  const { hasItem, toggleItem, setDrawerOpen } = useRfq();
  const key = `${systemSlug}::system-overview`;
  const added = hasItem(key);

  return (
    <button
      type="button"
      className={`btn btn--lg ${added ? "btn--teal" : "btn--gold"}`}
      onClick={() => {
        toggleItem({
          key,
          systemSlug,
          systemName,
          brandLabel,
          itemName: `تسعيرة شاملة للنظام (${diameterRange})`,
          diameters: [diameterRange],
          unit: "مقايسة",
        });
        if (!added) setDrawerOpen(true);
      }}
    >
      {added ? (
        <>
          <Check aria-hidden="true" /> مُضاف لحقيبة المقايسات
        </>
      ) : (
        <>
          <ClipboardPlus aria-hidden="true" /> أضف النظام للمقايسة
        </>
      )}
    </button>
  );
}
