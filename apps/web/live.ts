import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { State, Delivery } from "../../packages/cricket-engine";
import type { Fan } from "../../packages/shared";
export const base = "/api/matches/demo/";
export type Session = { user: Fan; token: string };
export type Snapshot = { state: State; seq: number; running: boolean };
export async function api<T>(path: string, body?: object): Promise<T> {
  const session = JSON.parse(sessionStorage.getItem("session") || "null");
  const res = await fetch(path.startsWith("/") ? path : base + path, {
    method: body ? "POST" : "GET",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(session ? { Authorization: "Bearer " + session.token } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  });
  if (res.status === 401 && session) window.dispatchEvent(new Event("expired"));
  const result = await res.json();
  if (!res.ok) throw Error(result.message);
  return result;
}
export function useLive() {
  const cache = useQueryClient();
  const { data, error, refetch } = useQuery({
    queryKey: ["match"],
    queryFn: async () => {
      const [m] = await api<Snapshot[]>("/api/matches");
      localStorage.setItem("snapshot", JSON.stringify(m));
      return m;
    },
    initialData: () =>
      (JSON.parse(localStorage.getItem("snapshot") || "null") as Snapshot) ||
      undefined,
    refetchInterval: 6000,
    retry: 1,
  });
  const [online, connect] = useState(false);
  const seq = data?.seq;
  const feed = useQuery({
    queryKey: ["feed"],
    enabled: seq !== undefined,
    refetchInterval: 30000,
    queryFn: async () => {
      const rows = (
        await api<{ balls: Delivery[] }>(
          "balls?since=" + Math.max(0, (seq || 0) - 300),
        )
      ).balls.reverse();
      const newer =
        cache
          .getQueryData<Delivery[]>(["feed"])
          ?.filter((b) => b.seq > (rows[0]?.seq || 0)) || [];
      return [...newer, ...rows].slice(0, 300);
    },
  });
  const ready = seq !== undefined;
  useEffect(() => {
    if (!ready) return;
    let stopped = false,
      ws: WebSocket,
      timer: number,
      attempt = 0,
      cursor = cache.getQueryData<Snapshot>(["match"])!.seq;
    function start() {
      if (stopped || !navigator.onLine) return;
      ws = new WebSocket(
        location.origin.replace(/^http/, "ws") +
          "/ws?matchId=demo&since=" +
          cursor,
      );
      ws.onopen = () => {
        attempt = 0;
        void cache.invalidateQueries().then(() => {
          if (!stopped && ws.readyState === 1) connect(true);
        });
      };
      ws.onmessage = (e) => {
        const b = JSON.parse(e.data);
        if (b.type === "ball") {
          if (b.seq <= cursor) return;
          if (b.seq !== cursor + 1) return ws.close();
          cursor = b.seq;
          cache.setQueryData<Delivery[]>(["feed"], (rows) =>
            rows && rows[0]?.seq >= b.seq
              ? rows
              : [b, ...(rows || [])].slice(0, 300),
          );
          void cache.invalidateQueries({ queryKey: ["match"] });
          if (b.closed || b.over === 1)
            for (const k of ["leaderboard", "predictions"])
              void cache.invalidateQueries({ queryKey: [k] });
        } else if (b.type === "commentary") {
          cache.setQueriesData<Delivery[]>({ queryKey: ["feed"] }, (rows) =>
            rows?.map((r) => (r.seq === b.seq ? { ...r, ...b } : r)),
          );
        } else void cache.invalidateQueries({ queryKey: [b.type] });
      };
      ws.onclose = () => {
        if (stopped) return;
        connect(false);
        timer = window.setTimeout(
          start,
          Math.min(15000, 500 * 2 ** attempt++) + Math.random() * 500,
        );
      };
    }
    function disconnect() {
      connect(false);
      clearTimeout(timer);
      ws?.close();
    }
    function resume() {
      clearTimeout(timer);
      if (!ws || ws.readyState === WebSocket.CLOSED) start();
      else if (ws.readyState === WebSocket.CLOSING)
        timer = window.setTimeout(resume, 250);
    }
    window.addEventListener("offline", disconnect);
    window.addEventListener("online", resume);
    start();
    return () => {
      stopped = true;
      window.removeEventListener("offline", disconnect);
      window.removeEventListener("online", resume);
      disconnect();
    };
  }, [ready, cache]);
  return {
    data,
    error,
    refetch,
    loading: feed.isLoading,
    failed: !!feed.error,
    retry: () => void feed.refetch(),
    online: online && !error,
    balls:
      feed.data?.filter(
        (b) => b.cycle === data?.state.cycle && b.seq <= data!.seq,
      ) || [],
  };
}
