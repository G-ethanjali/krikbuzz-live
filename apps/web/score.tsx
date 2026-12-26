import { useState } from "react";
import { Radio, Activity } from "lucide-react";
import {
  bowler,
  notation,
  rate,
  teams,
  type Delivery,
  type State,
} from "../../packages/cricket-engine";
export function Crest({ i }: { i: number }) {
  return (
    <svg className="crest" viewBox="0 0 52 56" aria-hidden>
      <path
        d="M3 5L26 1L49 5V27Q48 43 26 54Q4 43 3 27Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        fill="currentColor"
        d={
          i
            ? "M7 27Q18 7 40 15Q24 16 27 26Q32 34 44 21Q40 40 12 36Q25 33 18 25Q14 22 7 27"
            : "M7 11L32 18L44 17L37 23L28 24L20 41L21 27L11 19L26 22Z"
        }
      />
    </svg>
  );
}
function Chip({ b }: { b: Delivery }) {
  return <span className={"chip e" + b.event}>{b.event}</span>;
}
export function Score({
  s,
  balls,
  status,
}: {
  s: State;
  balls: Delivery[];
  status: string;
}) {
  const c = s.cards[s.i],
    p = bowler(c),
    target = s.cards[0].r + 1;
  return (
    <section className="score">
      <div className="row">
        <small role="status" className={status === "Live" ? "good" : ""}>
          ● {status}
        </small>
        <small>T20 · Simulated · Match {s.cycle}</small>
      </div>
      <div className="teams">
        {[s.i, 1 - s.i].map((i, k) => (
          <div className={"team t" + i} key={i}>
            <Crest i={i} />
            <div>
              <h2>{teams[i]}</h2>
              {k && !s.i ? (
                <p>Yet to bat</p>
              ) : (
                <>
                  <span className="number">
                    {s.cards[i].r}/{s.cards[i].w}
                  </span>{" "}
                  <small>({notation(s.cards[i].b)})</small>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="row meta">
        <span>Innings {s.i + 1}</span>
        <span>
          CRR <b>{rate(c.r, c.b)}</b>
        </span>
        {!!s.i && (
          <>
            <span>
              Target <b>{target}</b>
            </span>
            <span>
              RRR <b>{s.result ? "—" : rate(target - c.r, 120 - c.b)}</b>
            </span>
          </>
        )}
      </div>
      {s.result ? (
        <strong>{s.result}</strong>
      ) : (
        <>
          {!!s.i && (
            <strong>
              {target - c.r} needed from {120 - c.b} balls
            </strong>
          )}
          <div className="players">
            {[c.a, c.n].map((n, i) => (
              <div key={n}>
                <small>{i ? "Non-striker" : "On strike"}</small>
                <br />
                {c.bat[n].name}{" "}
                <b>
                  {c.bat[n].r} ({c.bat[n].b})
                </b>
              </div>
            ))}
            <div>
              <small>Bowling</small>
              <br />
              {p.name}{" "}
              <b>
                {p.w}/{p.r}
              </b>
            </div>
          </div>
        </>
      )}
      <div className="recent">
        <small>Recent</small>
        {balls
          .slice(0, 6)
          .reverse()
          .map((b) => (
            <Chip key={b.seq} b={b} />
          ))}
      </div>
    </section>
  );
}
export function Feed({ balls }: { balls: Delivery[] }) {
  const [filter, set] = useState("All");
  const rows = balls.filter(
    (b) =>
      filter === "All" ||
      (filter === "Wickets" ? b.event === "W" : ["4", "6"].includes(b.event)),
  );
  return (
    <section>
      <div className="row">
        <h2>
          <Radio />
          Commentary
        </h2>
        <select
          aria-label="Filter deliveries"
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          {["All", "Boundaries", "Wickets"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <div className="timeline">
        {!rows.length && <p>No matching deliveries yet.</p>}
        {rows.map((b) => (
          <article key={b.seq}>
            {b.closed && (
              <strong>
                Innings {b.innings} · Over {b.over} ended · {b.total} runs ·{" "}
                {b.score}
              </strong>
            )}
            <div className="delivery">
              <small>{b.label}</small>
              <Chip b={b} />
              <div>
                <b>
                  {b.bowler} to {b.batter} · {b.runs} run
                  {b.runs !== 1 ? "s" : ""}
                </b>
                <p>
                  {b.ai ? "AI" : "Facts"} ·{" "}
                  {b.commentary || b.event + " · " + b.score}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Stats({ s }: { s: State }) {
  const [i, set] = useState(s.i),
    c = s.cards[i];
  return (
    <section>
      <h2>
        <Activity />
        Scorecard
      </h2>
      {teams.map((t, n) => (
        <button
          key={t}
          aria-pressed={i === n}
          disabled={n > s.i}
          onClick={() => set(n)}
        >
          {t}
        </button>
      ))}
      <h3>Runs per over</h3>
      <div className="bars">
        {c.overs.map((n, j) => (
          <span
            key={j}
            style={{ height: 20 + (80 * n) / Math.max(1, ...c.overs) + "%" }}
            title={"Over " + (j + 1)}
          >
            {n}
          </span>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            {["Batting", "R", "B", "4s", "6s", "SR"].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {c.bat.slice(0, c.w + 2).map((p) => (
            <tr key={p.name}>
              <td>
                {p.name}
                <br />
                <small>{p.out || "not out"}</small>
              </td>
              <td>{p.r}</td>
              <td>{p.b}</td>
              <td>{p.four}</td>
              <td>{p.six}</td>
              <td>{p.b ? ((100 * p.r) / p.b).toFixed(1) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Extras {c.extras} · Fall of wickets {c.falls.join(", ") || "—"}
      </p>
      <table>
        <thead>
          <tr>
            {["Bowling", "O", "M", "R", "W", "Econ"].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {c.bowl
            .filter((p) => p.b || p.r)
            .map((p) => (
              <tr key={p.name}>
                <td>{p.name}</td>
                <td>{notation(p.b)}</td>
                <td>{p.maidens}</td>
                <td>{p.r}</td>
                <td>{p.w}</td>
                <td>{rate(p.r, p.b)}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </section>
  );
}
