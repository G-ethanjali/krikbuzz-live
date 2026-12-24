export const teams = ["Jaipur Falcons", "Kochi Tides"];
const names = [
  "A Sharma",
  "R Iyer",
  "S Singh",
  "V Roy",
  "K Khan",
  "N Patel",
  "J Rao",
  "M Das",
  "D Sen",
  "B Kumar",
  "P Shah",
  "Y Nair",
  "T Raj",
  "L Varma",
  "H Ali",
  "G Paul",
  "C Dev",
  "U Bhat",
  "F Gill",
  "I Bose",
  "O Jain",
  "Z Ravi",
];
function side(id: number) {
  return names
    .slice(id * 11, id * 11 + 11)
    .map((name) => ({
      name,
      r: 0,
      b: 0,
      four: 0,
      six: 0,
      out: "",
      w: 0,
      maidens: 0,
    }));
}
function innings(id: number) {
  return {
    bat: side(id),
    bowl: side(1 - id),
    r: 0,
    w: 0,
    b: 0,
    a: 0,
    n: 1,
    extras: 0,
    free: false,
    attempts: 0,
    overs: [0],
    falls: [] as string[],
    charged: 0,
  };
}
export function fresh(cycle = 1) {
  return { cycle, i: 0, result: "", cards: [innings(0), innings(1)] };
}
export type State = ReturnType<typeof fresh>;
export const notation = (b: number) => Math.floor(b / 6) + "." + (b % 6);
export const rate = (r: number, b: number) =>
  b ? ((6 * r) / b).toFixed(2) : "—";
export const bowler = (c: State["cards"][number]) =>
  c.bowl[10 - (Math.floor(c.b / 6) % 5)];
export function upcoming(s: State) {
  const c = s.cards[s.i],
    over = 1 + Math.floor(c.b / 6) + Number(c.attempts > 0);
  return s.result
    ? null
    : over <= 20
      ? { innings: s.i + 1, over }
      : s.i
        ? null
        : { innings: 2, over: 1 };
}
const events = [
  "0",
  "0",
  "0",
  "0",
  "1",
  "1",
  "1",
  "1",
  "1",
  "2",
  "2",
  "3",
  "4",
  "4",
  "6",
  "Wd",
  "Nb",
  "B",
  "Lb",
  "W",
] as const;
export function random(seq: number) {
  let x = Math.imul(seq ^ 1234567, 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return events[((x ^ (x >>> 16)) >>> 0) % events.length];
}
export function play(
  s: State,
  seq: number,
  event: (typeof events)[number] = random(seq),
) {
  if (s.result) Object.assign(s, fresh(s.cycle + 1));
  const c = s.cards[s.i],
    a = c.bat[c.a],
    p = bowler(c),
    over = Math.floor(c.b / 6) + 1,
    innings = s.i + 1;
  if (c.free && event === "W") event = "0";
  const legal = event !== "Wd" && event !== "Nb",
    bye = event === "B" || event === "Lb",
    bat = Number(event) || 0,
    runs = bat + Number(bye || !legal);
  const swap = () => {
    [c.a, c.n] = [c.n, c.a];
  };
  const label = Math.floor(c.b / 6) + "." + ((c.b % 6) + 1);
  c.attempts++;
  c.overs[over - 1] += runs;
  c.r += runs;
  c.extras += runs - bat;
  if (!bye) {
    p.r += runs;
    c.charged += runs;
  }
  if (event !== "Wd") a.b++;
  if (legal) {
    c.b++;
    p.b++;
    c.free = false;
  } else if (event === "Nb") c.free = true;
  a.r += bat;
  if (bat === 4) a.four++;
  if (bat === 6) a.six++;
  if (event === "W") {
    p.w++;
    c.w++;
    a.out = "b " + p.name;
    c.falls.push(c.r + "–" + c.w + " (" + label + ")");
    if (c.w < 10) c.a = c.w + 1;
  }
  if (legal && runs % 2) swap();
  const end = legal && c.b % 6 === 0,
    done = c.b === 120 || c.w === 10 || (s.i === 1 && c.r > s.cards[0].r);
  if (end) {
    if (!c.charged) p.maidens++;
    c.charged = 0;
    swap();
    c.attempts = 0;
    if (!done) c.overs.push(0);
  }
  if (done) {
    if (!s.i) s.i = 1;
    else {
      const d = c.r - s.cards[0].r;
      s.result =
        d > 0
          ? teams[1] + " won by " + (10 - c.w) + " wickets"
          : d < 0
            ? teams[0] + " won by " + -d + " runs"
            : "Tie";
    }
  }
  return {
    seq,
    cycle: s.cycle,
    innings,
    over,
    label,
    batter: a.name,
    bowler: p.name,
    event,
    runs,
    score: c.r + " / " + c.w,
    total: c.overs[over - 1],
    closed: end || done,
    done,
  };
}
export type Delivery = ReturnType<typeof play> & {
  commentary?: string;
  ai?: boolean;
};
