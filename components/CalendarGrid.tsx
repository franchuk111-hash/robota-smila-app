import { MONTH_NAMES, MONTH_SLUGS, WEEKDAYS, buildMonth, monthStats, workDaysLabel } from "@/lib/calendar";

// anchors={false}: сторінка сама ставить id місяців на свої заголовки.
export default function CalendarGrid({ year, anchors = true }: { year: number; anchors?: boolean }) {
  return (
    <div className="cal-grid">
      {MONTH_NAMES.map((name, m) => {
        const ms = monthStats(m, year);
        return (
          <div className="cal-month" id={anchors ? `${MONTH_SLUGS[m]}-${year}` : undefined} key={m}>
            <h3>{name}</h3>
            <div className="cal-week">
              {WEEKDAYS.map((w) => (
                <span key={w} className="cal-wd">
                  {w}
                </span>
              ))}
            </div>
            <div className="cal-days">
              {buildMonth(m, year).map((c, i) =>
                c ? (
                  <span
                    key={i}
                    className={"cal-day" + (c.holiday ? " holiday" : c.weekend ? " weekend" : "")}
                    title={c.holiday || undefined}
                  >
                    {c.day}
                  </span>
                ) : (
                  <span key={i} className="cal-day empty" />
                )
              )}
            </div>
            <div style={{ textAlign: "center", fontSize: 13, color: "var(--muted)", marginTop: 10 }}>
              {workDaysLabel(ms.work)} · {ms.hours} год
            </div>
          </div>
        );
      })}
    </div>
  );
}
