import {ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Title, Tooltip} from "chart.js";
import {format, getDay, parse, startOfWeek} from "date-fns";
import React, {useState} from "react";
import {Calendar, dateFnsLocalizer, Event} from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import {Bar, Doughnut} from "react-chartjs-2";
import {EngineerColors, generateSchedule, isMonday, rangeCovered, TEAM, toDayMap} from "./scheduler";
import "./style.css";
import {YearView} from "./YearView";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const locales = {"en-US": undefined};
const localizer = dateFnsLocalizer({format, parse, startOfWeek, getDay, locales});

function startOfWeekMonday(d: Date) {
  const x = new Date(d);
  const day = x.getDay();
  const diff = (day + 6) % 7;
  x.setDate(x.getDate() - diff);
  return x;
}

function toYMD(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

interface CalendarEvent extends Event {
  engineer: string;
  offFriday: boolean;
}

export default function App() {
  const todayMonday = startOfWeekMonday(new Date());
  const [startDate, setStartDate] = useState(toYMD(todayMonday));
  const [startEngineer, setStartEngineer] = useState<string>("Steven");
  const [startOffFriday, setStartOffFriday] = useState(false);
  const [weeks, setWeeks] = useState(52);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"month" | "year">("month");
  const [yearViewYear, setYearViewYear] = useState(new Date().getFullYear());

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [dayMap, setDayMap] = useState<Map<string, any>>(new Map());
  const [summary, setSummary] = useState<any>(null);

  const handleGenerate = () => {
    const start = new Date(startDate);
    if (!isMonday(start)) {
      const monday = startOfWeekMonday(start);
      setStartDate(toYMD(monday));
      return;
    }

    const result = generateSchedule({
      startMonday: start,
      startEngineer,
      startOffFriday,
      weeks,
    });

    const dayMapData = toDayMap(result.weeks);
    const range = rangeCovered(result.weeks);

    const evts: CalendarEvent[] = [];
    dayMapData.forEach((ann, key) => {
      const [y, m, d] = key.split("-").map(Number);
      const date = new Date(y, m - 1, d);
      evts.push({
        title: ann.engineer,
        start: date,
        end: date,
        engineer: ann.engineer,
        offFriday: ann.offFridayWeek,
      });

      // Add special event on Friday if it's an off-Friday week
      if (ann.offFridayWeek && date.getDay() === 5) {
        evts.push({
          title: "🏖️ OFF FRIDAY",
          start: date,
          end: date,
          engineer: "OFF_FRIDAY",
          offFriday: true,
        });
      }
    });

    setEvents(evts);
    setDayMap(dayMapData);
    setSummary(result.summary);
    if (range) {
      setCalendarDate(range.start);
      setYearViewYear(range.start.getFullYear());
    }
  };

  React.useEffect(() => {
    handleGenerate();
  }, []);

  const handleExportCSV = () => {
    if (events.length === 0) return;

    // Create CSV content
    const headers = ["Date", "Day of Week", "Engineer", "Off Friday Week"];
    const rows = events
      .filter((e) => e.engineer !== "OFF_FRIDAY")
      .map((e) => {
        const date = e.start as Date;
        const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        return [toYMD(date), dayNames[date.getDay()], e.engineer, e.offFriday ? "Yes" : "No"];
      });

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    // Create blob and download
    const blob = new Blob([csvContent], {type: "text/csv;charset=utf-8;"});
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `support-rotation-${toYMD(new Date())}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const eventStyleGetter = (event: CalendarEvent) => {
    // Special styling for off-Friday indicator
    if (event.engineer === "OFF_FRIDAY") {
      return {
        style: {
          backgroundColor: "#ef4444",
          border: "2px solid #991b1b",
          borderRadius: "4px",
          opacity: 1,
          color: "#ffffff",
          fontSize: "0.75rem",
          fontWeight: 700,
          textAlign: "center" as const,
        },
      };
    }

    const color = EngineerColors[event.engineer as keyof typeof EngineerColors];
    return {
      style: {
        backgroundColor: color,
        border: event.offFriday ? "3px solid #ef4444" : "1px solid rgba(0,0,0,0.1)",
        borderRadius: "4px",
        opacity: 1,
        color: "#ffffff",
        fontSize: "0.85rem",
        fontWeight: 600,
        boxShadow: event.offFriday ? "0 0 0 1px #ef4444" : "none",
      },
    };
  };

  return (
    <div className="app-container">
      <header>
        <h1>Support Rotation Calendar</h1>
        <div className="controls">
          <div className="field">
            <label>Start Monday</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div className="field">
            <label>Start Engineer</label>
            <select value={startEngineer} onChange={(e) => setStartEngineer(e.target.value)}>
              {TEAM.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>First week is off Friday?</label>
            <select
              value={startOffFriday ? "true" : "false"}
              onChange={(e) => setStartOffFriday(e.target.value === "true")}
            >
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>
          <div className="field">
            <label>Weeks to generate</label>
            <input
              type="number"
              min="1"
              max="520"
              value={weeks}
              onChange={(e) => setWeeks(parseInt(e.target.value, 10))}
            />
          </div>
          <button onClick={handleGenerate}>Generate</button>
          <button onClick={handleExportCSV} style={{background: "#10b981"}}>
            Export CSV
          </button>
        </div>
      </header>

      <div className="legend">
        {TEAM.map((name) => (
          <div key={name} className="chip">
            <span className="swatch" style={{background: EngineerColors[name as keyof typeof EngineerColors]}}></span>
            {name}
          </div>
        ))}
        <div className="chip">
          <span className="swatch off" style={{background: "#fff", border: "3px solid #ef4444"}}></span>
          Off-Friday week (red border)
        </div>
      </div>

      <div className="view-controls">
        <button className={viewMode === "month" ? "active" : ""} onClick={() => setViewMode("month")}>
          Month View
        </button>
        <button className={viewMode === "year" ? "active" : ""} onClick={() => setViewMode("year")}>
          Year View
        </button>
      </div>

      {viewMode === "month" ? (
        <div className="calendar-container">
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{height: 600}}
            eventPropGetter={eventStyleGetter}
            date={calendarDate}
            onNavigate={(date) => setCalendarDate(date)}
            views={["month"]}
            defaultView="month"
          />
        </div>
      ) : (
        <YearView year={yearViewYear} dayMap={dayMap} onYearChange={setYearViewYear} />
      )}

      {summary && (
        <div className="stats-section">
          <h2>Fairness & Rotation Metrics</h2>
          <div className="charts">
            <div className="chart-box">
              <h3>Total Weeks per Engineer</h3>
              <Bar
                data={{
                  labels: TEAM,
                  datasets: [
                    {
                      label: "Weeks on Support",
                      data: TEAM.map((name) => summary.counts[name]),
                      backgroundColor: TEAM.map((name) => EngineerColors[name as keyof typeof EngineerColors]),
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {labels: {color: "#e5e7eb"}},
                  },
                  scales: {
                    x: {ticks: {color: "#9ca3af"}, grid: {color: "#374151"}},
                    y: {ticks: {color: "#9ca3af"}, grid: {color: "#374151"}},
                  },
                }}
              />
            </div>

            <div className="chart-box">
              <h3>Off-Friday Coverage</h3>
              <Doughnut
                data={{
                  labels: TEAM,
                  datasets: [
                    {
                      label: "Off-Friday Weeks",
                      data: TEAM.map((name) => summary.offCounts[name]),
                      backgroundColor: TEAM.map((name) => EngineerColors[name as keyof typeof EngineerColors]),
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {labels: {color: "#e5e7eb"}},
                  },
                }}
              />
            </div>

            <div className="chart-box stats-table">
              <h3>Rotation Gap Stats (weeks)</h3>
              <table>
                <thead>
                  <tr>
                    <th>Engineer</th>
                    <th>Average</th>
                    <th>Minimum</th>
                  </tr>
                </thead>
                <tbody>
                  {TEAM.map((name) => (
                    <tr key={name}>
                      <td>{name}</td>
                      <td>{summary.avgGap[name] !== null ? summary.avgGap[name].toFixed(2) : "n/a"}</td>
                      <td>{summary.minGap[name] ?? "n/a"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
