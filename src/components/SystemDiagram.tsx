import type { DiagramKind } from "@/data/systems";

/**
 * Custom architectural CAD / blueprint SVG visuals for each of the 14 engineering systems.
 * Uses crisp 1.25–1.5px stroke geometry in Brand Kit v1.0 Petrol, Quds Gold, and Deep Navy
 * on a calm warm drafting background — never heavy dark boxes with generic plus signs.
 */
export function SystemDiagram({
  kind,
  accent = "petrol",
  label,
  diameterRange,
}: {
  kind: DiagramKind;
  accent?: "gold" | "petrol" | "navy";
  label?: string;
  diameterRange?: string;
}) {
  const strokeMain =
    accent === "gold" ? "#8C6E2B" : accent === "navy" ? "#0D1B33" : "#15707E";
  const strokeHi =
    accent === "gold" ? "#C49A3F" : accent === "navy" ? "#2A4A85" : "#3A8C99";
  const tintFill =
    accent === "gold" ? "#F6EEDC" : accent === "navy" ? "#EEF1F7" : "#ECF5F6";

  const idSuffix = kind;

  return (
    <div className={`sysdiag sysdiag--${accent}`} aria-hidden="true">
      <svg
        viewBox="0 0 360 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="sysdiag__svg"
      >
        <defs>
          <pattern
            id={`grid-${idSuffix}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="rgba(13, 27, 51, 0.06)"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>

        <rect width="360" height="220" fill={`url(#grid-${idSuffix})`} />

        {/* Subtle corner architectural crosshairs */}
        <path
          d="M16 28V16H28M332 16H344V28M16 192V204H28M332 204H344V192"
          stroke="rgba(13, 27, 51, 0.16)"
          strokeWidth="1"
        />

        {kind === "ppr-pressure" || kind === "ppr-green" || kind === "banninger-manifold" ? (
          <g>
            {/* Horizontal + vertical welded pipe manifold cross-section */}
            <rect x="44" y="92" width="272" height="32" rx="4" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <rect x="150" y="34" width="60" height="150" rx="4" fill="#fff" fillOpacity="0.65" stroke={strokeMain} strokeWidth="1.5" />
            <path d="M126 88H234V128H126Z" fill={tintFill} stroke={strokeMain} strokeWidth="1.8" />
            <circle cx="180" cy="108" r="22" fill="#fff" stroke={strokeHi} strokeWidth="1.6" />
            <circle cx="180" cy="108" r="12" fill="none" stroke={strokeMain} strokeWidth="1.2" strokeDasharray="3 3" />
            <path d="M44 108H316" stroke={strokeHi} strokeWidth="1" strokeDasharray="6 4" />
            <path d="M180 34V184" stroke={strokeHi} strokeWidth="1" strokeDasharray="6 4" />
            {/* Dimension arrows */}
            <path d="M44 152H126M44 146V158M126 146V158" stroke="#5F6673" strokeWidth="1" />
            <path d="M234 72H316M234 66V78M316 66V78" stroke="#5F6673" strokeWidth="1" />
            {kind === "banninger-manifold" && (
              <>
                <circle cx="90" cy="108" r="7" fill="#fff" stroke={strokeHi} strokeWidth="1.5" />
                <circle cx="270" cy="108" r="7" fill="#fff" stroke={strokeHi} strokeWidth="1.5" />
                <path d="M90 101V84M270 101V84" stroke={strokeMain} strokeWidth="1.5" />
              </>
            )}
          </g>
        ) : kind === "ppr-insulated" ? (
          <g>
            {/* Concentric UV jacket + foam insulation + PPR core */}
            <circle cx="136" cy="110" r="64" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <circle cx="136" cy="110" r="50" fill="#fff" stroke={strokeHi} strokeWidth="1.4" strokeDasharray="4 3" />
            <circle cx="136" cy="110" r="32" fill={tintFill} stroke={strokeMain} strokeWidth="1.8" />
            <circle cx="136" cy="110" r="21" fill="#fff" stroke={strokeMain} strokeWidth="1.2" />
            {/* Extended insulated barrel */}
            <path d="M200 72H316V148H200" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <path d="M200 84H316M200 136H316" stroke={strokeHi} strokeWidth="1.2" strokeDasharray="5 3" />
            <path d="M220 96H316M220 124H316" stroke={strokeMain} strokeWidth="1.4" />
            {/* UV rays hint */}
            <path d="M240 42L248 56M268 38V54M296 42L288 56" stroke="#C49A3F" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        ) : kind === "drainage-white" || kind === "drainage-gasket" || kind === "pvc-riser" ? (
          <g>
            {/* 45° Y-branch drainage stack blueprint */}
            <rect x="76" y="30" width="46" height="160" rx="3" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <path d="M122 104L244 46L266 86L122 154Z" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <rect x="68" y="34" width="62" height="14" rx="2" fill="#fff" stroke={strokeHi} strokeWidth="1.6" />
            <rect x="68" y="172" width="62" height="14" rx="2" fill="#fff" stroke={strokeHi} strokeWidth="1.6" />
            <path d="M236 40L256 30L280 78L260 88Z" fill="#fff" stroke={strokeHi} strokeWidth="1.6" />
            {kind === "drainage-gasket" && (
              <>
                <rect x="72" y="39" width="54" height="4" rx="2" fill={strokeMain} />
                <rect x="72" y="177" width="54" height="4" rx="2" fill={strokeMain} />
                <path d="M244 37L266 81" stroke={strokeMain} strokeWidth="4" strokeLinecap="round" />
              </>
            )}
            <path d="M99 24V198" stroke={strokeHi} strokeWidth="1" strokeDasharray="5 4" />
            <path d="M110 132L272 56" stroke={strokeHi} strokeWidth="1" strokeDasharray="5 4" />
            {/* Slope arc indicator */}
            <path d="M164 134A42 42 0 0 0 182 106" stroke="#C49A3F" strokeWidth="1.2" />
          </g>
        ) : kind === "schedule-pipe" ? (
          <g>
            {/* Stepped wall-thickness comparison: BS / Sch 40 / Sch 80 */}
            <circle cx="96" cy="110" r="46" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <circle cx="96" cy="110" r="38" fill="#fff" stroke={strokeMain} strokeWidth="1.2" />
            <circle cx="184" cy="110" r="46" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <circle cx="184" cy="110" r="33" fill="#fff" stroke={strokeHi} strokeWidth="1.4" />
            <circle cx="272" cy="110" r="46" fill={tintFill} stroke={strokeMain} strokeWidth="1.8" />
            <circle cx="272" cy="110" r="27" fill="#fff" stroke={strokeMain} strokeWidth="1.6" />
            {/* Crosshair axes */}
            <path d="M40 110H328" stroke="rgba(13,27,51,0.22)" strokeWidth="0.9" strokeDasharray="4 4" />
            <path d="M96 54V166M184 54V166M272 54V166" stroke="rgba(13,27,51,0.2)" strokeWidth="0.9" strokeDasharray="4 4" />
            <text x="96" y="178" textAnchor="middle" fill="#5F6673" fontSize="10" fontFamily="monospace">BS</text>
            <text x="184" y="178" textAnchor="middle" fill="#5F6673" fontSize="10" fontFamily="monospace">SCH 40</text>
            <text x="272" y="178" textAnchor="middle" fill="#0D1B33" fontSize="10" fontWeight="700" fontFamily="monospace">SCH 80</text>
          </g>
        ) : kind === "smarthome-pvc" ? (
          <g>
            {/* Linear stainless drain channel + gully trap blueprint */}
            <rect x="48" y="64" width="264" height="32" rx="4" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            {[74, 98, 122, 146, 170, 194, 218, 242, 266, 290].map((x) => (
              <rect key={x} x={x} y="71" width="14" height="18" rx="2" fill="#fff" stroke={strokeHi} strokeWidth="1" />
            ))}
            <path d="M164 96V162H196V96" fill={tintFill} stroke={strokeMain} strokeWidth="1.5" />
            <rect x="136" y="152" width="88" height="28" rx="6" fill="#fff" stroke={strokeMain} strokeWidth="1.6" />
            <path d="M180 46V188" stroke={strokeHi} strokeWidth="0.9" strokeDasharray="4 4" />
          </g>
        ) : kind === "kessel-drain" ? (
          <g>
            {/* Floor drain housing with odor trap */}
            <rect x="108" y="54" width="144" height="18" rx="3" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <path d="M126 72V150H234V72" fill="#fff" stroke={strokeMain} strokeWidth="1.6" />
            <path d="M150 96V134H210V96" fill={tintFill} stroke={strokeHi} strokeWidth="1.4" />
            <rect x="234" y="106" width="76" height="30" rx="2" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <path d="M160 150V182H200V150" fill={tintFill} stroke={strokeMain} strokeWidth="1.4" strokeDasharray="4 3" />
            <path d="M52 121H316" stroke={strokeHi} strokeWidth="0.9" strokeDasharray="5 4" />
          </g>
        ) : kind === "pump-connector" ? (
          <g>
            {/* Booster pump impeller + braided flexible hose */}
            <circle cx="122" cy="112" r="46" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <circle cx="122" cy="112" r="26" fill="#fff" stroke={strokeHi} strokeWidth="1.4" />
            <path d="M122 86V138M96 112H148" stroke={strokeMain} strokeWidth="1.3" />
            <rect x="108" y="42" width="28" height="24" rx="2" fill="#fff" stroke={strokeMain} strokeWidth="1.5" />
            <path d="M168 112C206 112 204 72 246 72C276 72 288 102 310 102" stroke={strokeMain} strokeWidth="14" strokeLinecap="round" fill="none" strokeOpacity="0.22" />
            <path d="M168 112C206 112 204 72 246 72C276 72 288 102 310 102" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" fill="none" />
            <path d="M168 112C206 112 204 72 246 72C276 72 288 102 310 102" stroke={strokeHi} strokeWidth="1" strokeDasharray="4 4" fill="none" />
            <rect x="298" y="90" width="18" height="24" rx="2" fill="#fff" stroke={strokeMain} strokeWidth="1.5" />
          </g>
        ) : kind === "chemical-seal" ? (
          <g>
            {/* Canister + waterproofing membrane + droplet geometry */}
            <rect x="66" y="76" width="76" height="96" rx="6" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <rect x="82" y="56" width="44" height="20" rx="3" fill="#fff" stroke={strokeMain} strokeWidth="1.5" />
            <rect x="82" y="102" width="44" height="44" rx="4" fill="#fff" stroke={strokeHi} strokeWidth="1.2" />
            <rect x="176" y="96" width="122" height="76" rx="8" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <path d="M192 96V76H282V96" fill="#fff" stroke={strokeMain} strokeWidth="1.5" />
            <path d="M237 112C237 112 218 134 218 146C218 156 226.5 162 237 162C247.5 162 256 156 256 146C256 134 237 112 237 112Z" fill="#fff" stroke={strokeHi} strokeWidth="1.6" />
          </g>
        ) : kind === "concealed-mixer" ? (
          <g>
            {/* Architectural circular concealed mixer elevation */}
            <circle cx="146" cy="110" r="64" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <circle cx="146" cy="110" r="52" fill="#fff" stroke={strokeHi} strokeWidth="1.2" />
            <circle cx="146" cy="110" r="18" fill={tintFill} stroke={strokeMain} strokeWidth="1.8" />
            <rect x="139" y="110" width="14" height="46" rx="7" fill="#fff" stroke={strokeMain} strokeWidth="1.6" />
            {/* Diverter knob + concealed body section */}
            <circle cx="256" cy="110" r="38" fill="#fff" stroke={strokeMain} strokeWidth="1.6" />
            <rect x="249" y="88" width="14" height="44" rx="7" fill={tintFill} stroke={strokeHi} strokeWidth="1.5" />
            <path d="M146 34V186M256 58V162M72 110H304" stroke="rgba(13,27,51,0.18)" strokeWidth="0.9" strokeDasharray="4 4" />
          </g>
        ) : (
          <g>
            {/* Flush plate dual-flush architectural elevation */}
            <rect x="64" y="42" width="232" height="136" rx="10" fill={tintFill} stroke={strokeMain} strokeWidth="1.7" />
            <rect x="78" y="56" width="204" height="108" rx="6" fill="#fff" stroke={strokeHi} strokeWidth="1.1" />
            <rect x="108" y="78" width="84" height="64" rx="6" fill={tintFill} stroke={strokeMain} strokeWidth="1.6" />
            <rect x="206" y="78" width="46" height="64" rx="6" fill="#fff" stroke={strokeMain} strokeWidth="1.6" />
            <path d="M180 30V190M50 110H310" stroke="rgba(13,27,51,0.14)" strokeWidth="0.9" strokeDasharray="4 4" />
          </g>
        )}
      </svg>

      {(label || diameterRange) && (
        <div className="sysdiag__meta">
          {label && <span className="sysdiag__lbl">{label}</span>}
          {diameterRange && (
            <bdi className="sysdiag__dim num" dir="ltr">
              {diameterRange}
            </bdi>
          )}
        </div>
      )}
    </div>
  );
}
