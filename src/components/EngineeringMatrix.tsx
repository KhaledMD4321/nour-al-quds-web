"use client";

import { useState } from "react";
import { Check, Plus, ChevronDown, ClipboardPlus } from "lucide-react";
import type { MatrixGroup } from "@/data/systems";
import { useRfq } from "./RfqContext";

export function EngineeringMatrix({
  systemSlug,
  systemName,
  brandLabel,
  groups,
}: {
  systemSlug: string;
  systemName: string;
  brandLabel: string;
  groups: MatrixGroup[];
}) {
  const { hasItem, toggleItem, addMany, updateDiameters, setDrawerOpen } = useRfq();
  // Track selected diameter chips per row for precise RFQ quotes.
  const [selectedDims, setSelectedDims] = useState<Record<string, string[]>>({});

  function getRowDims(rowId: string, allDims: string[]): string[] {
    const picked = selectedDims[rowId];
    return picked && picked.length > 0 ? picked : allDims;
  }

  function toggleDim(rowId: string, dim: string, allDims: string[], itemKey: string) {
    setSelectedDims((prev) => {
      const current = prev[rowId] ?? [];
      const next = current.includes(dim)
        ? current.filter((d) => d !== dim)
        : [...current, dim];
      if (hasItem(itemKey)) {
        updateDiameters(itemKey, next.length > 0 ? next : allDims);
      }
      return { ...prev, [rowId]: next };
    });
  }

  function addGroupToRfq(group: MatrixGroup) {
    addMany(
      group.rows.map((row) => ({
        key: `${systemSlug}::${row.id}`,
        systemSlug,
        systemName,
        brandLabel,
        itemName: row.item,
        diameters: getRowDims(row.id, row.diameters),
        unit: row.unit,
      })),
    );
    setDrawerOpen(true);
  }

  return (
    <div className="ematrix">
      {groups.map((group, idx) => (
        <details
          key={group.id}
          className="ematrix__group"
          open={idx === 0}
        >
          <summary className="ematrix__head">
            <div className="ematrix__headtxt">
              <h3>{group.title}</h3>
              <p>{group.summary}</p>
            </div>
            <div className="ematrix__headmeta">
              <span className="ematrix__count num">{group.rows.length} بنود</span>
              <span className="ematrix__chev" aria-hidden="true">
                <ChevronDown />
              </span>
            </div>
          </summary>

          <div className="ematrix__body">
            <div className="ematrix__scroll">
              <table className="ematrix__table">
                <thead>
                  <tr>
                    <th>القطعة / التوصيف</th>
                    <th>الأقطار / الخيارات المتاحة (اضغط للتحديد)</th>
                    <th>المواصفة / الاستخدام</th>
                    <th>الوحدة</th>
                    <th>المقايسة</th>
                  </tr>
                </thead>
                <tbody>
                  {group.rows.map((row) => {
                    const key = `${systemSlug}::${row.id}`;
                    const added = hasItem(key);
                    const picked = selectedDims[row.id] ?? [];
                    return (
                      <tr key={row.id} className={added ? "is-added" : undefined}>
                        <td className="ematrix__itemcell">
                          <b>{row.item}</b>
                        </td>
                        <td>
                          <div className="ematrix__dims" role="group" aria-label={`مقاسات ${row.item}`}>
                            {row.diameters.map((dim) => {
                              const active = picked.includes(dim);
                              return (
                                <button
                                  key={dim}
                                  type="button"
                                  className={`dimchip${active ? " is-active" : ""}`}
                                  onClick={() => toggleDim(row.id, dim, row.diameters, key)}
                                  aria-pressed={active}
                                >
                                  <bdi dir="ltr" className="num">
                                    {dim}
                                  </bdi>
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="ematrix__spec">{row.spec}</td>
                        <td className="ematrix__unit">{row.unit}</td>
                        <td className="ematrix__action">
                          <button
                            type="button"
                            className={`btn btn--sm ${added ? "btn--teal" : "btn--outline"} ematrix__addbtn`}
                            onClick={() =>
                              toggleItem({
                                key,
                                systemSlug,
                                systemName,
                                brandLabel,
                                itemName: row.item,
                                diameters: getRowDims(row.id, row.diameters),
                                unit: row.unit,
                              })
                            }
                          >
                            {added ? (
                              <>
                                <Check aria-hidden="true" /> مُضاف
                              </>
                            ) : (
                              <>
                                <Plus aria-hidden="true" /> أضف للمقايسة
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="ematrix__groupfoot">
              <span className="ematrix__hint">
                تحديد الأقطار اختياري — عند عدم التحديد تُرسل كل مقاسات البند للاستعلام.
              </span>
              <button
                type="button"
                className="btn btn--ghost ematrix__addall"
                onClick={() => addGroupToRfq(group)}
              >
                <ClipboardPlus aria-hidden="true" /> أضف المجموعة كاملة للمقايسة
              </button>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
