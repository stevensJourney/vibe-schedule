import {DayAnnotation, EngineerColors} from "./scheduler";

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0);
}
function fmt(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const DOW = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface YearViewProps {
  year: number;
  dayMap: Map<string, DayAnnotation>;
  onYearChange: (year: number) => void;
}

export function YearView({year, dayMap, onYearChange}: YearViewProps) {
  return (
    <div className="year-view">
      <div className="year-header">
        <button onClick={() => onYearChange(year - 1)}>‹ {year - 1}</button>
        <h2>{year}</h2>
        <button onClick={() => onYearChange(year + 1)}>{year + 1} ›</button>
      </div>
      <div className="year-grid">
        {Array.from({length: 12}, (_, monthIndex) => {
          const monthStart = new Date(year, monthIndex, 1);
          const monthEnd = endOfMonth(monthStart);
          const startWeekday = monthStart.getDay();

          return (
            <div key={monthIndex} className="mini-month">
              <div className="mini-month-header">{MONTHS[monthIndex]}</div>
              <div className="mini-month-grid">
                {DOW.map((d, i) => (
                  <div key={i} className="mini-dow">
                    {d}
                  </div>
                ))}
                {Array.from({length: startWeekday}, (_, i) => (
                  <div key={`empty-${i}`} className="mini-day empty"></div>
                ))}
                {Array.from({length: monthEnd.getDate()}, (_, i) => {
                  const day = i + 1;
                  const date = new Date(year, monthIndex, day);
                  const key = fmt(date);
                  const ann = dayMap.get(key);
                  const isWeekend = date.getDay() === 0 || date.getDay() === 6;

                  return (
                    <div
                      key={day}
                      className={`mini-day ${isWeekend ? "weekend" : ""}`}
                      style={{
                        backgroundColor: ann ? EngineerColors[ann.engineer as keyof typeof EngineerColors] : undefined,
                        border: ann?.offFridayWeek ? "2px solid #ef4444" : undefined,
                        fontWeight: ann ? 700 : 400,
                        color: ann ? "#ffffff" : "#374151",
                        boxShadow: ann?.offFridayWeek ? "inset 0 0 0 1px #ef4444" : undefined,
                      }}
                      title={ann ? ann.engineer : undefined}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
