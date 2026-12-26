import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Radio,
  Activity,
  Target,
  MessagesSquare,
  Sparkles,
  Sun,
  Moon,
  ArrowRight,
} from "lucide-react";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "@fontsource/barlow-condensed/700.css";
import "./style.css";
import { useLive, type Session } from "./live";
import { Score, Feed, Stats } from "./score";
import { Account, Predict, Talk } from "./fans";
import { Dashboard } from "./dashboard";
const cache = new QueryClient({
  defaultOptions: { queries: { gcTime: 30000 } },
});
const tabs = ["Live", "Stats", "Predict", "Chat", "AI"];
function App() {
  const { data, online, balls, refetch, error } = useLive();
  const [tab, select] = useState(location.hash === "#match" ? 0 : -1),
    [light, theme] = useState(localStorage.theme === "light"),
    [session, set] = useState<Session | null>(
      JSON.parse(sessionStorage.session || "null"),
    ),
    [open, toggle] = useState(false);
  function account(s: Session | null) {
    sessionStorage.session = JSON.stringify(s);
    set(s);
    toggle(false);
    cache.removeQueries({ queryKey: ["predictions"] });
    cache.removeQueries({ queryKey: ["admin"] });
  }
  useEffect(() => {
    document.documentElement.classList.toggle("light", light);
    localStorage.theme = light ? "light" : "dark";
  }, [light]);
  useEffect(() => {
    const reset = () => {
      account(null);
      toggle(true);
    };
    window.addEventListener("expired", reset);
    return () => window.removeEventListener("expired", reset);
  }, []);
  const user = session?.user,
    props = { user, login: () => toggle(true) },
    status = !online
      ? "Offline · last known"
      : data?.running
        ? "Live"
        : "Paused";
  return (
    <>
      <header>
        <a href="/" className="brand">
          <img src="/mark.svg" alt="" />
          KRIKBUZZ <em>LIVE</em>
        </a>
        <button aria-label="Toggle theme" onClick={() => theme(!light)}>
          {light ? <Moon /> : <Sun />}
        </button>
        <Account
          session={session}
          set={account}
          open={open}
          toggle={toggle}
          running={!!data?.running}
        />
      </header>
      {location.pathname === "/admin" ? (
        user?.admin ? (
          <Dashboard />
        ) : (
          <main>
            <button onClick={() => toggle(true)}>Administrator sign in</button>
          </main>
        )
      ) : !data ? (
        <main>
          {error ? (
            <button onClick={() => refetch()}>Unable to connect · Retry</button>
          ) : (
            <section>Loading match…</section>
          )}
        </main>
      ) : (
        <main className={tab < 0 ? "landing" : "match"}>
          {tab < 0 ? (
            <div>
              <small>FEATURED MATCH / T20</small>
              <h1>
                Every Ball.
                <br />
                <em>Every Moment.</em>
              </h1>
              <button
                className="primary"
                onClick={() => {
                  location.hash = "match";
                  select(0);
                }}
              >
                Enter Match Centre <ArrowRight />
              </button>
            </div>
          ) : (
            <nav>
              {[Radio, Activity, Target, MessagesSquare, Sparkles].map(
                (Icon, i) => (
                  <button
                    key={i}
                    aria-pressed={tab === i}
                    onClick={() => {
                      select(i);
                      window.scrollTo(0, 0);
                    }}
                  >
                    <Icon />
                    {tabs[i]}
                  </button>
                ),
              )}
            </nav>
          )}
          <div className="maincol">
            {tab >= 0 && (
              <div className="compact">
                {status} · {data.state.i ? "KOC" : "JAI"}{" "}
                {data.state.cards[data.state.i].r}/
                {data.state.cards[data.state.i].w} ·{" "}
                {data.state.cards[data.state.i].b} balls
              </div>
            )}
            <Score s={data.state} balls={balls} status={status} />
            {tab >= 0 && (
              <div className={tab > 1 ? "desk" : ""}>
                {tab === 1 ? (
                  <Stats key={data.state.cycle} s={data.state} />
                ) : (
                  <Feed balls={balls} />
                )}
              </div>
            )}
          </div>
          {tab >= 0 && (
            <aside>
              <div className={tab === 2 ? "" : "desk"}>
                <Predict {...props} s={data.state} />
              </div>
              {[false, true].map((ai, i) => (
                <div key={i} className={tab === 3 + i ? "" : "desk"}>
                  <Talk key={user?.id} ai={ai} {...props} />
                </div>
              ))}
            </aside>
          )}
        </main>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={cache}>
    <App />
  </QueryClientProvider>,
);
