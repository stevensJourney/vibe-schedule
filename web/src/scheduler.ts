export type ScheduleOptions = {
  startMonday: Date;
  startEngineer: string;
  startOffFriday: boolean;
  weeks: number;
};

export type WeekAssignment = {
  weekIndex: number;
  monday: Date;
  friday: Date;
  engineer: string;
  offFriday: boolean;
};

export type Summary = {
  counts: Record<string, number>;
  offCounts: Record<string, number>;
  avgGap: Record<string, number | null>;
  minGap: Record<string, number | null>;
};

export const TEAM = ["Steven", "Simon", "Christiaan", "Manrich"] as const;
export type Engineer = (typeof TEAM)[number];

const COLORS: Record<Engineer, string> = {
  Steven: "#3b82f6",
  Simon: "#f59e0b",
  Christiaan: "#10b981",
  Manrich: "#8b5cf6",
};
export const EngineerColors = COLORS;

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function fmt(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function isMonday(d: Date) {
  return d.getDay() === 1;
}

function rotateToHead(order: string[], name: string) {
  const idx = order.indexOf(name);
  if (idx <= 0) return order;
  return order.slice(idx).concat(order.slice(0, idx));
}

export function generateSchedule(opts: ScheduleOptions): {weeks: WeekAssignment[]; summary: Summary} {
  const {startMonday, startEngineer, startOffFriday, weeks} = opts;
  if (!isMonday(startMonday)) throw new Error("startMonday must be a Monday");
  if (!TEAM.includes(startEngineer as Engineer)) throw new Error("Unknown engineer");
  if (!(Number.isInteger(weeks) && weeks > 0)) throw new Error("weeks must be positive integer");

  let offFriday = startOffFriday;
  let order = rotateToHead([...TEAM], startEngineer);
  let index = 0;

  const assignments: WeekAssignment[] = [];
  let current = new Date(startMonday);
  let lastAssigned: string | null = null;

  const counts: Record<string, number> = Object.fromEntries(TEAM.map((n) => [n, 0])) as Record<string, number>;
  const offCounts: Record<string, number> = Object.fromEntries(TEAM.map((n) => [n, 0])) as Record<string, number>;
  const history: Record<string, number[]> = Object.fromEntries(TEAM.map((n) => [n, []])) as Record<string, number[]>;

  for (let i = 0; i < weeks; i++) {
    let engineer = order[index];
    if (engineer === lastAssigned) {
      index = (index + 1) % order.length;
      engineer = order[index];
    }
    const monday = new Date(current);
    const friday = addDays(monday, 4);

    assignments.push({weekIndex: i, monday, friday, engineer, offFriday});

    counts[engineer]++;
    if (offFriday) offCounts[engineer]++;
    history[engineer].push(i);

    lastAssigned = engineer;

    index = (index + 1) % order.length;
    if (offFriday) index = (index + 1) % order.length; // extra step to rotate off-Friday parity

    current = addDays(current, 7);
    offFriday = !offFriday;
  }

  const avgGap: Record<string, number | null> = {};
  const minGap: Record<string, number | null> = {};
  for (const name of TEAM) {
    const weeksHit = history[name];
    if (weeksHit.length < 2) {
      avgGap[name] = null;
      minGap[name] = null;
      continue;
    }
    const gaps: number[] = [];
    for (let j = 1; j < weeksHit.length; j++) gaps.push(weeksHit[j] - weeksHit[j - 1]);
    const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    const min = Math.min(...gaps);
    avgGap[name] = avg;
    minGap[name] = min;
  }

  return {weeks: assignments, summary: {counts, offCounts, avgGap, minGap}};
}

export type DayAnnotation = {engineer: string; offFridayWeek: boolean};

export function toDayMap(weeks: WeekAssignment[]): Map<string, DayAnnotation> {
  const map = new Map<string, DayAnnotation>();
  for (const wk of weeks) {
    for (let d = 0; d < 5; d++) {
      // Mon..Fri only
      const day = addDays(wk.monday, d);
      map.set(fmt(day), {engineer: wk.engineer, offFridayWeek: wk.offFriday});
    }
  }
  return map;
}

export function rangeCovered(weeks: WeekAssignment[]) {
  if (weeks.length === 0) return null;
  const start = new Date(weeks[0].monday);
  const end = new Date(weeks[weeks.length - 1].friday);
  return {start, end};
}
