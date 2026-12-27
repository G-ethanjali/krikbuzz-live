import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import * as Dialog from "@radix-ui/react-dialog";
import {
  UserRound,
  X,
  Trophy,
  Sparkles,
  MessagesSquare,
  Target,
} from "lucide-react";
import { api, type Session } from "./live";
import {
  buckets,
  signup,
  credentials,
  type Fan,
  type Entry,
  type Message,
  type PickRow,
} from "../../packages/shared";
import { upcoming, type State } from "../../packages/cricket-engine";

export function Account({
  session,
  set,
  running,
  open,
  toggle,
}: {
  session: Session | null;
  set: (s: Session | null) => void;
  running: boolean;
  open: boolean;
  toggle: (b: boolean) => void;
}) {
  const [create, mode] = useState(false),
    [show, reveal] = useState(false);
  const { register, handleSubmit } = useForm<{
    email: string;
    password: string;
    name: string;
    confirm: string;
  }>();
  const login = useMutation({
    mutationFn: async ({
      name,
      email,
      password,
      confirm,
    }: {
      email: string;
      password: string;
      name: string;
      confirm: string;
    }) => {
      if (create && confirm !== password) throw Error("Passwords must match");
      const parsed = create
        ? signup.safeParse({ name, email, password })
        : credentials.safeParse({ email, password });
      if (!parsed.success)
        throw Error(
          parsed.error.issues[0].path + " • " + parsed.error.issues[0].message,
        );
      return api<Session>(
        "/api/auth/" + (create ? "signup" : "login"),
        parsed.data,
      );
    },
    onSuccess: set,
  });
  const cache = useQueryClient();
  const control = useMutation({
    mutationFn: () => api("simulate", { running: !running }),
    onSuccess: () => cache.invalidateQueries(),
  });
  return (
    <Dialog.Root open={open} onOpenChange={toggle}>
      <Dialog.Trigger className="profile">
        <UserRound aria-hidden />
        <span>{session?.user.name || "Sign in"}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className="dialog">
          <Dialog.Close aria-label="Close" className="float-right">
            <X />
          </Dialog.Close>
          <Dialog.Title>
            {session?.user.name || (create ? "Join the fans" : "Welcome back")}
          </Dialog.Title>
          <Dialog.Description>
            {session
              ? "Predictions and points are in Predict."
              : "Sign in to predict, chat and ask the match."}
          </Dialog.Description>
          {session ? (
            <>
              {session.user.admin && (
                <button
                  disabled={control.isPending}
                  onClick={() => {
                    if (
                      !running ||
                      confirm("Pause the live simulator for everyone?")
                    )
                      control.mutate();
                  }}
                >
                  {running ? "Pause" : "Resume"} simulator
                </button>
              )}
              {session.user.admin && <a href="/admin">Dashboard</a>}
              <button onClick={() => set(null)}>Sign out</button>
              {control.error?.message}
            </>
          ) : (
            <form onSubmit={handleSubmit((v) => login.mutate(v))}>
              {create && (
                <label>
                  Name
                  <input required {...register("name")} />
                </label>
              )}
              <label>
                Email
                <input type="email" required {...register("email")} />
              </label>
              <label>
                Password
                <input
                  required
                  minLength={8}
                  maxLength={128}
                  type={show ? "text" : "password"}
                  {...register("password")}
                />
              </label>
              {create && (
                <>
                  <small>8–128 characters • 12 or more recommended</small>
                  <label>
                    Confirm password
                    <input
                      required
                      type={show ? "text" : "password"}
                      {...register("confirm")}
                    />
                  </label>
                </>
              )}
              <button type="button" onClick={() => reveal(!show)}>
                {show ? "Hide" : "Show"} password
              </button>
              <p role="alert">{login.error?.message}</p>
              <button className="primary w-full" disabled={login.isPending}>
                {login.isPending
                  ? "Please wait…"
                  : create
                    ? "Create account"
                    : "Sign in"}
              </button>
              <button
                type="button"
                onClick={() => {
                  mode(!create);
                  login.reset();
                }}
              >
                {create ? "Already registered? Sign in" : "New fan? Sign up"}
              </button>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
type Props = { user?: Fan; login: () => void };
export function Predict({
  s,
  user,
  login,
  boardOnly = false,
  pickOnly = false,
}: { s: State; boardOnly?: boolean; pickOnly?: boolean } & Props) {
  const next = upcoming(s),
    cache = useQueryClient();
  const history = useQuery({
    queryKey: ["predictions", user?.id, s.cycle],
    enabled: !!user && !boardOnly,
    queryFn: () => api<PickRow[]>("predictions"),
    refetchInterval: 10000,
  });
  const board = useQuery({
    queryKey: ["leaderboard", s.cycle],
    enabled: !pickOnly,
    queryFn: () => api<Entry[]>("leaderboard"),
    refetchInterval: 10000,
  });
  const selected = history.data?.find(
    (p) => p.over === next?.over && p.innings === next.innings,
  );
  const pick = useMutation({
    mutationFn: (bucket: string) => api("predictions", { ...next, bucket }),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["predictions"] }),
  });
  return (
    <>
      {!boardOnly && (
        <section className="pickPanel">
          <h2>
            <Target />
            Predict the over
          </h2>
          {next ? (
            <>
              <p>
                Innings {next.innings} · Over {next.over} / 20
              </p>
              <h3>Predict total runs in the next over</h3>
              <div className="flex gap-2">
                {buckets.map((b) => (
                  <button
                    className="grow"
                    aria-pressed={selected?.bucket === b}
                    disabled={!!selected || pick.isPending || history.isLoading}
                    key={b}
                    onClick={() => (user ? pick.mutate(b) : login())}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <small role="status">
                {!user ? "Sign in to predict. Picks lock on the first delivery, including extras."
                  : history.isLoading ? "Checking predictions…"
                  : pick.isPending ? "Submitting prediction…"
                  : selected
                  ? "Saved • " + selected.bucket + " runs"
                  : "Open · Choose once. Locks on the first delivery, including extras."}
              </small>
            </>
          ) : (
            <p>Predictions locked</p>
          )}
          <p role="alert">{pick.error?.message || history.error?.message}</p>
          <details>
            <summary>My Predictions &amp; Scoring Rules</summary>
            <p>Exact +10 · adjacent +3 · otherwise 0</p>
            {history.data?.map((p) => (
              <p key={p.innings + "-" + p.over}>
                I{p.innings} · Over {p.over} · {p.bucket} →{" "}
                {p.total === null
                  ? (p === selected ? "Submitted" : "Locked · Awaiting result")
                  : p.total + " runs / +" + p.points}
              </p>
            ))}
          </details>
        </section>
      )}
      {!pickOnly && (
        <section className="ranks">
          <h2>
            <Trophy />
            Leaderboard
          </h2>
          {board.isLoading ? (
            <p>Loading standings…</p>
          ) : board.error ? (
            <p role="alert">{board.error.message}</p>
          ) : (
            !board.data?.length && <p>Predict an over to join. Ranks appear after predictions settle.</p>
          )}
          <div className="scroll">
            {board.data?.map((p, i) => (
              <div className="row" key={p.userId}>
                <b>
                  <span className="rank">#{i + 1}</span> {p.name}
                  {p.userId === user?.id ? " (you)" : ""}
                </b>
                <small>
                  {p.correct}/{p.settled} exact
                </small>
                <strong>{p.points} pts</strong>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
const suggestions = [
  "Who is the top scorer?",
  "What is the current run rate?",
  "Who has taken the most wickets?",
  "What happened in the previous over?",
  "How many runs are required to win?",
  "Explain the current match situation.",
];
export function Talk({ ai, user, login }: Props & { ai: boolean }) {
  const [text, edit] = useState(""),
    [history, save] = useState<string[]>([]);
  const cache = useQueryClient(),
    max = ai ? 500 : 300;
  const chat = useQuery({
    queryKey: ["chat"],
    enabled: !ai,
    queryFn: () => api<Message[]>("chat"),
    refetchInterval: 15000,
  });
  const provider = useQuery({
    queryKey: ["provider"],
    queryFn: () => api<{ status: string }>("/api/ai/status"),
    refetchInterval: 30000,
  });
  const send = useMutation({
    mutationFn: () =>
      ai
        ? api<{ answer: string }>("ask", { question: text })
        : api<{ answer?: string }>("chat", { text }),
    onSuccess: (r) => {
      if (r.answer) save([text + " — " + r.answer, ...history]);
      else void cache.invalidateQueries({ queryKey: ["chat"] });
      edit("");
    },
  });
  return (
    <section className="talk">
      <h2>
        {ai ? (
          <>
            <Sparkles />
            Ask the Match
          </>
        ) : (
          <>
            <MessagesSquare />
            Fan chat
          </>
        )}
      </h2>
      <small role="status">
        {provider.isLoading
          ? "Checking Gemini…"
          : provider.isError ? "Gemini status unavailable"
          : provider.data?.status === "cooldown"
            ? ai ? "Gemini paused · Match statistics only" : "Chat paused · Moderation temporarily unavailable"
          : provider.data?.status === "connected"
            ? ai
              ? "Gemini available · Answers use match data"
              : "Gemini moderation available"
            : provider.data?.status === "unverified"
              ? "Gemini configured · Awaiting a successful request"
              : ai
                ? "AI unavailable · Match statistics only"
                : "Chat paused · Moderation unavailable"}
      </small>
      {!user && <p>{ai ? "Sign in to ask a question." : "Sign in to send a message."}</p>}
      {ai && (
        <select
          disabled={send.isPending}
          aria-label="Suggested questions"
          value=""
          onChange={(e) => edit(e.target.value)}
        >
          <option value="" disabled>
            Suggested questions
          </option>
          {suggestions.map((q) => (
            <option key={q}>{q}</option>
          ))}
        </select>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (user) send.mutate();
          else login();
        }}
      >
        <input
          disabled={send.isPending}
          aria-describedby={ai ? "question-count" : "message-count"}
          maxLength={max}
          aria-label={ai ? "Question" : "Message"}
          value={text}
          onChange={(e) => edit(e.target.value)}
          placeholder={ai ? "Ask about the score…" : "Join the conversation…"}
        />
        <div className="row">
          <small id={ai ? "question-count" : "message-count"}>
            {text.length}/{max} characters
          </small>
          <button className="primary" disabled={send.isPending || !text.trim()}>
            {send.isPending ? (ai ? "Answering…" : "Sending…") : ai ? "Ask" : "Send"}
          </button>
        </div>
      </form>
      <p role="alert">{send.error?.message || chat.error?.message}</p>
      <div className="scroll" aria-live={ai ? "polite" : "off"}>
        {ai ? (
          history.length ? (
            history.map((line, i) => <article key={i}>{line}</article>)
          ) : (
            <p>Choose a question or ask about the current match.</p>
          )
        ) : chat.isLoading ? (
          <p>Loading messages…</p>
        ) : chat.error ? null : chat.data?.length ? (
          chat.data.map((m) => (
            <article key={m.id}>
              <b>{m.user.name}</b>{" "}
              <small>{new Date(m.at).toLocaleTimeString()}</small>
              <p>{m.text}</p>
            </article>
          ))
        ) : (
          <p>Start the discussion. Keep it kind.</p>
        )}
      </div>
    </section>
  );
}
