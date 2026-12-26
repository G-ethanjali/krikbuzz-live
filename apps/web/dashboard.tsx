import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "./live";
type Person = {
  name: string;
  email: string;
  admin: boolean;
  registered: string | null;
  lastLogin: string | null;
  loginCount: number;
};
type Event = { at: string; user: Person; type: string; result: string };
const date = (v: string | null) =>
  v ? new Date(v).toLocaleString() : "Unknown";
const labels: Record<string, string> = {
  users: "Registered fans and admins",
  registrations: "New today (UTC)",
  uniqueLogins: "Unique logins today (UTC)",
  logins: "Successful logins",
  connections: "Sockets on this server",
  ai: "AI provider",
  attempts: "Provider requests",
  generated: "AI lines generated",
  lastLatencyMs: "Last AI line (ms)",
  queued: "Pending commentary",
};
export function Dashboard() {
  const [activity, switchView] = useState(false),
    [page, move] = useState(1),
    [q, search] = useState(""),
    [role, filter] = useState("all");
  const metrics = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: () => api<Record<string, string | number>>("/api/admin/overview"),
    refetchInterval: 6000,
    retry: false,
  });
  const path =
    (activity
      ? "login-events?"
      : "users?q=" + encodeURIComponent(q) + "&role=" + role + "&") +
    "page=" +
    page;
  const list = useQuery({
    queryKey: ["admin", path],
    queryFn: () =>
      api<{
        rows: ((Person | Event) & { id: string | number })[];
        more: boolean;
      }>("/api/admin/" + path),
    retry: false,
  });
  const control = useMutation({
    mutationFn: (running: boolean) => api("simulate", { running }),
    onSuccess: () => metrics.refetch(),
  });
  const paused = metrics.data?.simulator === "paused";
  return (
    <main className="dashboard">
      <h1>Match operations</h1>
      {metrics.data && (
        <>
          <div className="metrics">
            {Object.entries(metrics.data).map(([k, v]) => (
              <section key={k}>
                <small>{labels[k] || k}</small>
                <strong>{v}</strong>
              </section>
            ))}
          </div>
          <button
            disabled={control.isPending}
            onClick={() => {
              if (paused || confirm("Pause the live simulator for everyone?"))
                control.mutate(paused);
            }}
          >
            {paused ? "Resume" : "Pause"} simulator
          </button>
        </>
      )}
      {(list.error || metrics.error || control.error) && (
        <p role="alert">
          Request failed.{" "}
          <button onClick={() => location.reload()}>Retry</button>
        </p>
      )}
      <section>
        <h2>{activity ? "Login activity" : "Registered users"}</h2>
        <button
          onClick={() => {
            move(1);
            switchView(!activity);
          }}
        >
          {activity ? "View users" : "View login activity"}
        </button>
        {!activity && (
          <>
            <input
              type="search"
              aria-label="Search users"
              placeholder="Name or email"
              value={q}
              maxLength={100}
              onChange={(e) => {
                move(1);
                search(e.target.value);
              }}
            />
            <select
              aria-label="Role"
              value={role}
              onChange={(e) => {
                move(1);
                filter(e.target.value);
              }}
            >
              <option value="all">All roles</option>
              <option value="fan">Fan</option>
              <option value="admin">Admin</option>
            </select>
          </>
        )}
        {list.isPending ? (
          <p role="status">Loading records…</p>
        ) : list.data && !list.data.rows.length ? (
          <p>No matching records</p>
        ) : (
          <div style={{ overflowX: "auto" }} tabIndex={0}>
            <table>
              <thead>
                <tr>
                  {(activity
                    ? ["Name", "Email", "Time", "Event", "Result"]
                    : [
                        "Name",
                        "Email",
                        "Role",
                        "Registered",
                        "Last login",
                        "Logins",
                      ]
                  ).map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.data?.rows.map((r) => (
                  <tr key={r.id}>
                    {("user" in r
                      ? [
                          r.user.name,
                          r.user.email,
                          date(r.at),
                          r.type,
                          r.result,
                        ]
                      : [
                          r.name,
                          r.email,
                          r.admin ? "Admin" : "Fan",
                          date(r.registered),
                          r.lastLogin ? date(r.lastLogin) : "None recorded",
                          r.loginCount,
                        ]
                    ).map((v, i) => (
                      <td key={i}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <button disabled={page === 1} onClick={() => move(page - 1)}>
          Previous
        </button>{" "}
        Page {page}{" "}
        <button disabled={!list.data?.more} onClick={() => move(page + 1)}>
          Next
        </button>
      </section>
    </main>
  );
}
