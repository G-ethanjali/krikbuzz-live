import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Sun, Moon } from "lucide-react";
import { Sidebar, Tools, Workspace, routes, current } from "./shell";

import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "@fontsource/barlow-condensed/700.css";
import "./style.css";
import "./centre.css";
import { useLive, type Session } from "./live";

import { Account } from "./fans";
import { Dashboard } from "./dashboard";
const cache = new QueryClient({
  defaultOptions: { queries: { gcTime: 30000 } },
});

function App() {
  const { data, online, balls, refetch, error, loading, failed, retry } =
    useLive();
  const [tab, select] = useState(current),
    [mini, fold] = useState(localStorage.menu === "mini"),
    [light, theme] = useState(localStorage.theme === "light"),
    [session, set] = useState<Session | null>(
      JSON.parse(sessionStorage.session || "null"),
    ),
    [open, toggle] = useState(false);
  const [team, chooseTeam] = useState<number>();
  const admin = location.pathname === "/admin";
  useEffect(() => {
    const sync = () => select(current());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function go(i: number, team?: number) {
    chooseTeam(team);
    location.hash = routes[i];
    select(i);
    window.scrollTo(0, 0);
  }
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
        ? "Live updates"
        : "Paused";
  return (
    <div className={admin ? "" : "hub" + (mini ? " mini" : "")}>
      <header>
        {!admin && (
          <Sidebar
            tab={tab}
            go={go}
            mini={mini}
            collapse={() => {
              localStorage.menu = mini ? "full" : "mini";
              fold(!mini);
            }}
          />
        )}
        <a href="/" className="brand">
          <img src="/mark.svg" alt="" />
          KRIKBUZZ <em>LIVE</em>
        </a>
        {!admin && (
          <>
            <small
              className={
                "connection" + (online && data?.running ? " connected" : "")
              }
            >
              {!data ? "Connecting" : online ? status : "Offline"}
            </small>
            <Tools go={go} s={data?.state} balls={balls} />
          </>
        )}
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
        <Workspace
          s={data.state}
          balls={balls}
          status={status}
          go={go}
          tab={tab}
          {...props}
          team={team}
          loading={loading}
          failed={failed}
          retry={retry}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={cache}>
    <App />
  </QueryClientProvider>,
);
