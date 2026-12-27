import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  LayoutDashboard,
  Radio,
  ChartSpline,
  ClipboardList,
  Target,
  Trophy,
  MessagesSquare,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  Search,
  Menu,
  X,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import {
  teams,
  notation,
  type Delivery,
  type State,
} from "../../packages/cricket-engine";
import { Score, Players, Feed, Stats, Chip } from "./score";
import { Chart, Chase, Figures } from "./analytics";
import { Predict, Talk } from "./fans";
import type { Fan } from "../../packages/shared";
export const routes = [
  "home",
  "match",
  "stats",
  "analytics",
  "predict",
  "leaderboard",
  "chat",
  "ai",
];
const labels = [
  "Dashboard",
  "Match Centre",
  "Scorecard",
  "Analytics",
  "Predictions",
  "Leaderboard",
  "Fan chat",
  "Ask the Match",
];
const icons = [
  LayoutDashboard,
  Radio,
  ClipboardList,
  ChartSpline,
  Target,
  Trophy,
  MessagesSquare,
  Sparkles,
];
const names = [
  "Dashboard",
  "Match Centre",
  "Stats",
  "Analytics",
  "Predict",
  "Leaderboard",
  "Chat",
  "AI",
];
export function current() {
  return Math.max(0, routes.indexOf(location.hash.slice(1)));
}
type Go = (n: number, team?: number) => void;
export function Sidebar({
  tab,
  go,
  mini,
  collapse,
}: {
  tab: number;
  go: Go;
  mini: boolean;
  collapse: () => void;
}) {
  const [drawer, show] = useState(false);
  const links = (
    <nav aria-label="Primary">
      {labels.map((name, i) => {
        const Icon = icons[i];
        return (
          <div key={name}>
            {(i === 0 || i === 4) && (
              <small>{i ? "Fan zone" : "Match hub"}</small>
            )}
            <button
              title={name}
              aria-label={names[i]}
              aria-current={tab === i ? "page" : undefined}
              onClick={() => {
                go(i);
                show(false);
              }}
            >
              <Icon />
              <span>{name}</span>
            </button>
          </div>
        );
      })}
    </nav>
  );
  return (
    <>
      <div className="rail">
        {links}
        <button
          className="fold"
          aria-label={mini ? "Expand sidebar" : "Collapse sidebar"}
          title={mini ? "Expand sidebar" : "Collapse sidebar"}
          onClick={collapse}
        >
          {mini ? <PanelLeftOpen /> : <PanelLeftClose />}
          <span>Collapse menu</span>
        </button>
      </div>
      <Dialog.Root open={drawer} onOpenChange={show}>
        <Dialog.Trigger className="mobileMenu" aria-label="Open menu">
          <Menu />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="veil" />
          <Dialog.Content aria-describedby={undefined} className="drawer">
            <Dialog.Close aria-label="Close menu" className="float-right">
              <X />
            </Dialog.Close>
            <Dialog.Title>Navigation</Dialog.Title>
            {links}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
export function Tools({
  go,
  s,
  balls,
}: {
  go: Go;
  s?: State;
  balls: Delivery[];
}) {
  const [search, open] = useState(false),
    [q, query] = useState(""),
    [seen, read] = useState(Number(localStorage.lastNotice) || 0);
  const updates = balls
    .filter(
      (b) => b.done || b.event === "W" || b.event === "6" || b.event === "4",
    )
    .slice(0, 12);
  const match = teams.join(" vs ");
  const term = q.toLowerCase().trim();
  const matches = (name: string) => name.toLowerCase().includes(term);
  function visit(i: number, team?: number) {
    open(false);
    query("");
    go(i, team);
  }
  return (
    <>
      <Dialog.Root open={search} onOpenChange={open}>
        <Dialog.Trigger aria-label="Search matches" className="find">
          <Search />
          <span>Search matches or players</span>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="veil" />
          <Dialog.Content className="dialog tools">
            <Dialog.Close className="float-right" aria-label="Close search">
              <X />
            </Dialog.Close>
            <Dialog.Title>Match search</Dialog.Title>
            <Dialog.Description>
              Search the current simulation.
            </Dialog.Description>
            <input
              type="search"
              value={q}
              onChange={(e) => query(e.target.value)}
              placeholder="Team, player or match number"
              aria-label="Team, player or match number"
            />
            {s && matches(match + " JAI KOC T20 Match " + s.cycle) && (
              <button onClick={() => visit(1)}>
                {match}
                <ChevronRight />
              </button>
            )}
            {s &&
              term &&
              s.cards.map((c, i) =>
                c.bat
                  .filter((a) => matches(a.name))
                  .map((a) => (
                    <button
                      key={a.name}
                      onClick={() => visit(2, Math.min(i, s.i))}
                    >
                      <span>
                        {a.name} · {teams[i]}
                        <br />
                        <small>
                          {i > s.i || c.bat.indexOf(a) >= c.w + 2
                            ? "Yet to bat"
                            : a.r + " runs (" + a.b + ")"}
                        </small>
                      </span>
                      <ChevronRight />
                    </button>
                  )),
              )}
            {(!s ||
              (!matches(match + " JAI KOC T20 Match " + s.cycle) &&
                !s.cards.some((c) => c.bat.some((a) => matches(a.name))))) && (
              <p>No matches found.</p>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root
        onOpenChange={(value) => {
          if (!value && updates[0]) {
            read(updates[0].seq);
            localStorage.lastNotice = String(updates[0].seq);
          }
        }}
      >
        <Dialog.Trigger
          aria-label={
            updates[0]?.seq > seen ? "Notifications, unread" : "Notifications"
          }
          className="notices"
        >
          <Bell />
          {updates[0]?.seq > seen && <i />}
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="veil" />
          <Dialog.Content className="dialog tools">
            <Dialog.Close
              className="float-right"
              aria-label="Close notifications"
            >
              <X />
            </Dialog.Close>
            <Dialog.Title>Match alerts</Dialog.Title>
            <Dialog.Description>
              Recent boundaries, wickets and innings breaks
            </Dialog.Description>
            {!updates.length && <p>No highlights yet.</p>}
            {updates.map((b) => (
              <article className="delivery" key={b.seq}>
                <Chip b={b} />
                <div>
                  <b>
                    {b.done
                      ? "Innings ended"
                      : b.event === "W"
                        ? b.batter + " out"
                        : b.batter + " · " + b.runs + " runs"}
                  </b>
                  <br />
                  <small>
                    Innings {b.innings} · {b.label} · {b.score}
                  </small>
                </div>
              </article>
            ))}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
export function Workspace({
  s,
  balls,
  tab,
  go,
  user,
  login,
  status,
  loading,
  failed,
  retry,
  team,
}: {
  team?: number;
  s: State;
  balls: Delivery[];
  tab: number;
  go: Go;
  user?: Fan;
  login: () => void;
  status: string;
  loading: boolean;
  failed: boolean;
  retry: () => void;
}) {
  const props = { user, login },
    c = s.cards[s.i],
    last = balls[0];
  const feed = <Feed balls={balls} preview={!tab} />;
  const score = <Score s={s} balls={balls} status={status} />;
  const players = <Players s={s} />;
  const chase = <Chase s={s} balls={balls} />;
  return (
    <main tabIndex={-1} id="content" className={"workspace view" + tab}>
      <div className="ticker">
        <b>
          {tab > 1
            ? (s.i ? "KOC" : "JAI") +
              " " +
              c.r +
              "/" +
              c.w +
              " (" +
              notation(c.b) +
              ")"
            : "Latest ball"}
        </b>
        {last ? (
          <>
            <Chip b={last} />
            <span>
              {last.label} · {last.bowler} to {last.batter}
            </span>
            <small>
              {last.event === "W"
                ? "Wicket"
                : last.event === "Wd"
                  ? "Wide"
                  : last.event === "Nb"
                    ? "No-ball"
                    : last.runs
                      ? last.runs + (last.runs === 1 ? " run" : " runs")
                      : "Dot ball"}
            </small>
          </>
        ) : (
          <span>{loading ? "Loading deliveries…" : "Waiting for play"}</span>
        )}
      </div>
      {failed && (
        <button onClick={retry}>Delivery history unavailable · Retry</button>
      )}
      <div className="titleRow">
        <h1>{labels[tab]}</h1>
        {tab === 0 ? (
          <button className="primary" onClick={() => go(1)}>
            Enter Match Centre <ArrowUpRight />
          </button>
        ) : (
          <small>
            {teams[0]} vs {teams[1]} · T20
          </small>
        )}
      </div>
      <div className="panels">
        {tab === 0 && (
          <>
            {score}
            {players}
            <div>
              <Chart kind="Worm" s={s} />
              <button className="jump" onClick={() => go(3)}>
                View analytics <ChevronRight />
              </button>
            </div>
            {feed}
          </>
        )}
        {tab === 1 && (
          <>
            {score}
            {players}
            {feed}
            <div>
              <Predict s={s} {...props} pickOnly />
              {chase}
            </div>
          </>
        )}
        {tab === 2 && (
          <>
            <Stats key={s.cycle + "-" + team} s={s} team={team} />
            <div>
              <Chart kind="Manhattan" s={s} />
              {players}
            </div>
          </>
        )}
        {tab === 3 && (
          <>
            <div>
              <Chart s={s} kind="Worm" />
              <Chart s={s} kind="Manhattan" />
              <Figures s={s} />
            </div>
            <div>
              {chase}
              <Chart s={s} kind="Rate" />
              {players}
            </div>
          </>
        )}
        {tab === 4 && (
          <>
            <Predict s={s} {...props} pickOnly />
            <div>
              <Predict s={s} {...props} boardOnly />
              {players}
            </div>
          </>
        )}
        {tab === 5 && (
          <>
            <Predict s={s} {...props} boardOnly />
            <Predict s={s} {...props} pickOnly />
          </>
        )}
        {tab >= 6 && (
          <>
            <Talk key={tab + "-" + user?.id} ai={tab === 7} {...props} />
            <div>
              {players}
              {chase}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
