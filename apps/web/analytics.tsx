import { useMemo, useState } from "react";
import { Activity, ChartNoAxesColumn, Flag, TrendingUp } from "lucide-react";
import {
  rate,
  teams,
  type State,
  type Delivery,
} from "../../packages/cricket-engine";

type Card = State["cards"][number];
type Point = { x: number; y: number };
const codes = ["JAI", "KOC"];
function points(c: Card, kind: string) {
  let total = 0;
  const data: Point[] = [];
  c.overs.forEach((runs, i) => {
    const balls = Math.min(c.b, 6 * (i + 1));
    if (i * 6 >= balls && !runs) return;
    total += runs;
    if (kind === "Rate" && !balls) return;
    data.push({
      x: kind === "Manhattan" ? i + 1 : balls / 6,
      y: kind === "Rate" ? (total * 6) / balls : kind === "Worm" ? total : runs,
    });
  });
  return data;
}
type Kind = "Worm" | "Manhattan" | "Rate";
export function Chart({ s, kind }: { s: State; kind: Kind }) {
  const data = s.cards.slice(0, s.i + 1).map((c) => points(c, kind));
  const bars = kind === "Manhattan",
    worm = kind === "Worm";
  const step = Math.ceil(Math.max(4, ...data.flat().map((p) => p.y)) / 4);
  const max = 4 * step;
  const end = Math.max(
    5,
    Math.ceil(Math.max(...data.map((a) => a.length)) / 5) * 5,
  );
  const x = (v: number) => 38 + (v * 536) / end,
    y = (v: number) => 184 - (164 * v) / max;
  const [cursor, set] = useState<number | null>(null);
  const count = Math.max(...data.map((a) => a.length));
  const at = Math.min(cursor ?? count - 1, count - 1);
  const Icon = bars ? ChartNoAxesColumn : worm ? TrendingUp : Activity;
  return (
    <section className="chart">
      <div className="row">
        <h2>
          <Icon />
          {bars ? "Manhattan" : worm ? "Worm chart" : "Run-rate progression"}
        </h2>
        <small>
          {bars ? "Runs per over" : worm ? "Cumulative runs" : "Runs / over"}
        </small>
      </div>
      {!count ? (
        <p>
          Waiting for the first {kind === "Rate" ? "legal ball" : "delivery"}.
        </p>
      ) : (
        <>
          <small>
            Horizontal axis · {bars ? "Over number" : "Overs bowled (6 legal balls each)"}
            {" · "}Vertical axis · {bars ? "Runs in each over" : worm ? "Total runs" : "Cumulative run rate"}
          </small>
          <div className="legend">
            {data.map((a, i) => (
              <span key={i} className={"series s" + i}>
                <i />
                {codes[i]}{" "}
                <b>{a[at]?.y.toFixed(kind === "Rate" ? 2 : 0) ?? "—"}</b>
              </span>
            ))}
            <small>
              Over {at + 1}
              {s.cards
                .slice(0, s.i + 1)
                .some(
                  (c) =>
                    c.b < (at + 1) * 6 && c.overs.length > at && c.attempts > 0,
                )
                ? " · partial"
                : ""}
            </small>
          </div>
          <div className="plot" onPointerLeave={() => set(null)}>
            <svg viewBox="0 0 592 216" aria-hidden="true">
              <defs>
                <linearGradient id={"fade" + kind} x2="0" y2="1">
                  <stop stopColor="var(--action)" stopOpacity=".24" />
                  <stop offset="1" stopColor="var(--action)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3, 4].map((n) => (
                <g key={n}>
                  <text x="28" y={y(n * step) + 5} textAnchor="end">
                    {n * step}
                  </text>
                  <path
                    d={`M38 ${y(n * step)}H574`}
                    stroke="var(--line)"
                    strokeDasharray={n ? "4 5" : "0"}
                  />
                </g>
              ))}
              {Array.from({ length: end + 1 }, (_, i) => i)
                .filter((n) => n % (end === 5 ? 1 : end === 10 ? 2 : 5) === 0)
                .map((n) => (
                  <text key={n} textAnchor="middle" x={x(n)} y="207">
                    {n}
                  </text>
                ))}
              {data.map((a, i) => {
                if (!a.length) return null;
                const line = (worm ? [{ x: 0, y: 0 }, ...a] : a)
                  .map((p, j) => (j ? "L" : "M") + x(p.x) + " " + y(p.y))
                  .join(" ");

                return (
                  <g key={i} className={"s" + i}>
                    {bars ? (
                      a.map((p, j) => {
                        const w = (536 / end) * 0.34;
                        return (
                          <rect
                            key={j}
                            x={x(p.x - 0.5) + w * (i - data.length / 2) + 1}
                            y={y(p.y)}
                            width={w - 2}
                            height={184 - y(p.y)}
                            rx="2"
                            fill="currentColor"
                          />
                        );
                      })
                    ) : (
                      <>
                        {worm && !i && (
                          <path
                            d={line + ` V184 H38Z`}
                            fill={"url(#fade" + kind + ")"}
                          />
                        )}
                        <path
                          d={line}
                          fill="none"
                          stroke="currentColor"
                          strokeDasharray={i ? "8 4" : undefined}
                          strokeWidth="3"
                          strokeLinejoin="round"
                        />
                        {a.map((p, j) => (
                          <circle
                            key={j}
                            cx={x(p.x)}
                            cy={y(p.y)}
                            r={at === j ? 5 : 3}
                            fill="currentColor"
                            stroke="var(--panel)"
                            strokeWidth="1.5"
                          />
                        ))}
                      </>
                    )}
                  </g>
                );
              })}
              {cursor !== null && (
                <path
                  d={`M${x(at + (bars ? 0.5 : 1))} 12V184`}
                  stroke="var(--soft)"
                  strokeDasharray="3 3"
                />
              )}
            </svg>
            <input
              style={{ width: (count / end) * 90.54 + "%" }}
              aria-label={kind + " over"}
              type="range"
              min={1}
              max={count}
              value={at + 1}
              aria-valuetext={
                data
                  .map(
                    (a, i) =>
                      teams[i] + " " + (a[at]?.y.toFixed(2) ?? "unavailable"),
                  )
                  .join(", ") +
                ", over " +
                (at + 1)
              }
              onPointerMove={(e) => {
                if (e.pointerType === "mouse") {
                  const r = e.currentTarget.getBoundingClientRect();
                  set(
                    Math.max(
                      0,
                      Math.min(
                        count - 1,
                        Math.round(
                          ((e.clientX - r.left) * count) / r.width +
                            (bars ? -0.5 : -1),
                        ),
                      ),
                    ),
                  );
                }
              }}
              onChange={(e) => set(Math.min(count - 1, +e.target.value - 1))}
              onBlur={() => set(null)}
            />
          </div>
          <details>
            <summary>Over-by-over values</summary>
            <table>
              <thead>
                <tr>
                  <th>Over</th>
                  {data.map((_, i) => (
                    <th key={i}>{teams[i]}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: count }, (_, n) => (
                  <tr key={n}>
                    <td>{n + 1}</td>
                    {data.map((a, i) => (
                      <td key={i}>
                        {a[n]?.y.toFixed(kind === "Rate" ? 2 : 0) ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}

// Resample observed legal-ball outcomes exactly, bundling preceding extras.
// Each state holds the probability of still needing r runs with w wickets lost.
function estimate(s: State, balls: Delivery[]) {
  const c = s.cards[1],
    need = s.cards[0].r + 1 - c.r;
  if (!s.i || s.result || c.b < 12 || c.b >= 120 || need <= 0 || need > 500)
    return null;
  const outcomes = new Map<string, { runs: number; out: number; n: number }>();
  let legal = 0,
    extra = 0;
  for (const b of [...balls].reverse()) {
    extra += b.runs;
    if (b.event === "Nb" || b.event === "Wd") continue;
    const out = Number(b.event === "W"),
      key = extra + "-" + out;
    const value = outcomes.get(key) ?? { runs: extra, out, n: 0 };
    value.n++;
    outcomes.set(key, value);
    extra = 0;
    legal++;
  }
  if (
    legal < 60 ||
    legal !== s.cards[0].b + c.b ||
    !Array.from(outcomes.values()).some((o) => o.out)
  )
    return null;
  let mass = new Float64Array((need + 1) * 10),
    win = 0;
  mass[need * 10 + c.w] = 1;
  for (let b = c.b; b < 120; b++) {
    const next = new Float64Array(mass.length);
    for (let k = 10; k < mass.length; k++) {
      if (!mass[k]) continue;
      for (const o of outcomes.values()) {
        const p = (mass[k] * o.n) / legal;
        if (o.runs >= Math.floor(k / 10)) win += p;
        else if ((k % 10) + o.out < 10) next[k - o.runs * 10 + o.out] += p;
      }
    }
    mass = next;
  }
  return win * 100;
}
export function Chase({ s, balls }: { s: State; balls: Delivery[] }) {
  const c = s.cards[s.i],
    target = s.cards[0].r + 1;
  const chance = useMemo(() => estimate(s, balls), [s, balls]);
  return (
    <section>
      <h2>
        <Flag />
        Chase meter
      </h2>
      {!s.i ? (
        <p>
          Jaipur are setting the target. The chase starts in the second innings.
        </p>
      ) : (
        <>
          <div className="row">
            <b>{teams[1]}</b>
            <strong>
              {c.r} / {target} runs
            </strong>
          </div>
          <progress
            max={target}
            value={Math.min(target, c.r)}
            aria-label="Runs towards target"
          />
          <p>
            {s.result ||
              `${target - c.r} needed from ${120 - c.b} balls · Required rate ${rate(target - c.r, 120 - c.b)}`}
          </p>
          {!s.result &&
            (chance === null ? (
              <small>
                Waiting for enough complete ball history to estimate the chase.
              </small>
            ) : (
              <>
                <div className="row">
                  <b>Estimated win probability · KOC</b>
                  <strong>
                    {chance < 1
                      ? "<1"
                      : chance > 99
                        ? ">99"
                        : Math.round(chance)}
                    %
                  </strong>
                </div>
                <details>
                  <summary>How this is estimated</summary>
                  <p>
                    Chance of reaching the target before 120 legal balls or ten
                    wickets. Uses the frequency of runs and wickets in this
                    match, grouping extras with the next legal delivery. Assumes
                    independent outcomes, ignores player strength and counts
                    ties as unsuccessful chases.
                  </p>
                </details>
              </>
            ))}
        </>
      )}
    </section>
  );
}
export function Figures({ s }: { s: State }) {
  const cards = s.cards.slice(0, s.i + 1);
  const totals = (c: Card) => [
    c.r,
    c.w,
    c.b,
    rate(c.r, c.b),
    c.bat.reduce((a, b) => a + b.four, 0),
    c.bat.reduce((a, b) => a + b.six, 0),
    c.extras,
  ];
  return (
    <section>
      <h2>
        <Activity />
        Match statistics
      </h2>
      <table>
        <thead>
          <tr>
            <th>Innings</th>
            {cards.map((_, i) => (
              <th key={i}>{codes[i]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            "Runs",
            "Wickets",
            "Legal balls",
            "Run rate",
            "Fours",
            "Sixes",
            "Extras",
          ].map((v, i) => (
            <tr key={v}>
              <td>{v}</td>
              {cards.map((c, k) => (
                <td key={k}>{totals(c)[i]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
