/**
 * Hero drawing: the TRD thesis in one figure. Scattered inputs on the left,
 * one system in the middle, the views people actually use on the right.
 * Pure static SVG: no JS and no load-time animation, so it costs nothing to render.
 */
const inputs = ["Web forms", "Email", "WhatsApp", "Spreadsheets", "Payments"];
const outputs = ["Admin panel", "Client portal", "Dashboards", "Reports · invoices", "Alerts"];
const core = ["Intake", "Rules", "Database", "Automations"];

const ROW_Y = [70, 152, 234, 316, 398];
const BOX_H = 40;
const CORE = { x: 232, y: 110, w: 136, h: 330 };
const coreSlots = [150, 205, 260, 315, 370];

export function SystemSchematic({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 520" className={className} role="img" aria-labelledby="fig-title fig-desc">
      <title id="fig-title">Diagram: scattered business inputs routed through one system into dashboards, portals and reports</title>
      <desc id="fig-desc">
        Web forms, email, WhatsApp, spreadsheets and payments feed a single core of intake, rules, database and automations,
        which drives an admin panel, a client portal, dashboards, reports and alerts.
      </desc>

      {/* Registration marks */}
      {[
        [8, 8],
        [592, 8],
        [8, 512],
        [592, 512],
      ].map(([x, y], i) => (
        <g key={i} stroke="rgb(255 255 255 / 0.25)" strokeWidth="1">
          <path d={`M${x! - 6} ${y} h12 M${x} ${y! - 6} v12`} />
        </g>
      ))}

      <text x="20" y="30" className="fill-ink-3 font-mono" fontSize="10" letterSpacing="1.6">
        FIG. 01 — OPERATIONS, REWIRED
      </text>
      <text x="580" y="30" textAnchor="end" className="fill-ink-3 font-mono" fontSize="10" letterSpacing="1.6">
        SCALE 1:1
      </text>

      {/* Connectors: inputs → core */}
      {ROW_Y.map((y, i) => {
        const cy = y + BOX_H / 2;
        const ty = coreSlots[i]!;
        const d = `M170 ${cy} H201 V${ty} H${CORE.x}`;
        return (
          <path
            key={`in-${i}`}
            d={d}
            fill="none"
            stroke="rgb(255 255 255 / 0.22)"
            strokeWidth="1"
          />
        );
      })}
      {/* Connectors: core → outputs */}
      {ROW_Y.map((y, i) => {
        const cy = y + BOX_H / 2;
        const ty = coreSlots[i]!;
        const d = `M${CORE.x + CORE.w} ${ty} H399 V${cy} H430`;
        return (
          <path
            key={`out-${i}`}
            d={d}
            fill="none"
            stroke={i === 1 ? "var(--color-accent)" : "rgb(255 255 255 / 0.22)"}
            strokeWidth={i === 1 ? 1.5 : 1}
          />
        );
      })}

      {/* Junction dots */}
      {coreSlots.map((y, i) => (
        <g key={`dot-${i}`}>
          <circle cx={CORE.x} cy={y} r="2.5" fill="var(--color-navy-900)" stroke="rgb(255 255 255 / 0.45)" />
          <circle cx={CORE.x + CORE.w} cy={y} r="2.5" fill={i === 1 ? "var(--color-accent)" : "var(--color-navy-900)"} stroke={i === 1 ? "var(--color-accent)" : "rgb(255 255 255 / 0.45)"} />
        </g>
      ))}

      {/* Inputs */}
      {inputs.map((label, i) => (
        <g key={label}>
          <rect x="20" y={ROW_Y[i]} width="150" height={BOX_H} fill="rgb(255 255 255 / 0.03)" stroke="rgb(255 255 255 / 0.12)" rx="6" />
          <text x="34" y={ROW_Y[i]! + 25} className="fill-ink-2 font-mono" fontSize="11" letterSpacing="1">
            {label.toUpperCase()}
          </text>
          <text x="160" y={ROW_Y[i]! + 25} textAnchor="end" className="fill-ink-3 font-mono" fontSize="9">
            {`I${i + 1}`}
          </text>
        </g>
      ))}

      {/* Core */}
      <g>
        <rect x={CORE.x} y={CORE.y} width={CORE.w} height={CORE.h} fill="rgb(91 157 255 / 0.06)" stroke="rgb(91 157 255 / 0.55)" strokeWidth="1.25" rx="10" />
        <rect x={CORE.x + 6} y={CORE.y + 6} width={CORE.w - 12} height={CORE.h - 12} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeDasharray="2 4" rx="6" />
        <text x={CORE.x + CORE.w / 2} y={CORE.y - 14} textAnchor="middle" className="fill-gold font-mono" fontSize="10" letterSpacing="2">
          ONE SYSTEM
        </text>
        {core.map((label, i) => {
          const y = CORE.y + 58 + i * 68;
          return (
            <g key={label}>
              {i > 0 && <line x1={CORE.x + 18} x2={CORE.x + CORE.w - 18} y1={y - 38} y2={y - 38} stroke="rgb(255 255 255 / 0.08)" />}
              <text x={CORE.x + CORE.w / 2} y={y} textAnchor="middle" className="fill-ink font-display" fontSize="16" fontWeight="600">
                {label}
              </text>
            </g>
          );
        })}
      </g>

      {/* Outputs */}
      {outputs.map((label, i) => (
        <g key={label}>
          <rect
            x="430"
            y={ROW_Y[i]}
            width="150"
            height={BOX_H}
            fill={i === 1 ? "rgb(91 157 255 / 0.14)" : "rgb(255 255 255 / 0.03)"} rx="6"
            stroke={i === 1 ? "var(--color-accent)" : "rgb(255 255 255 / 0.12)"}
          />
          <text x="444" y={ROW_Y[i]! + 25} className={i === 1 ? "fill-accent-soft font-mono" : "fill-ink-2 font-mono"} fontSize="11" letterSpacing="1">
            {label.toUpperCase()}
          </text>
        </g>
      ))}

      {/* Dimension line */}
      <g stroke="rgb(255 255 255 / 0.2)" strokeWidth="1">
        <path d="M20 478 V490 M580 478 V490 M20 484 H580" />
      </g>
      <rect x="226" y="476" width="148" height="16" fill="#0f1419" />
      <text x="300" y="488" textAnchor="middle" className="fill-ink-3 font-mono" fontSize="9.5" letterSpacing="1.6">
        ONE SOURCE OF TRUTH
      </text>
    </svg>
  );
}
