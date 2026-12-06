"use client";

import { useState } from "react";
import { TIMELINE_ITEMS, getTimelineByYear } from "@/lib/timeline";

// The year is already picked in the tabs, so each row only needs its month.
function formatMonth(ym: string) {
  const [year, month] = ym.split("-").map(Number);
  if (!month) return String(year);
  return new Date(year, month - 1, 1).toLocaleDateString("en-US", { month: "short" });
}

export default function TimeLinePage() {
  const itemsByYear = getTimelineByYear();
  const years = Object.keys(itemsByYear).sort((a, b) => Number(b) - Number(a));
  const [selectedYear, setSelectedYear] = useState(years[0]);

  return (
    <main className="raw-doc">
      <div className="raw-doc-inner">
        <header className="page-head">
          <h1>
            Timeline <span className="page-count">({TIMELINE_ITEMS.length})</span>
          </h1>
          <p className="note">
            When and what I did.
          </p>
        </header>

        <div className="pill-row" role="group" aria-label="Filter timeline by year">
          {years.map((year) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`pill ${selectedYear === year ? "active" : ""}`}
            >
              {year} ({itemsByYear[year].length})
            </button>
          ))}
        </div>

        <ol className="home-timeline timeline-page-list" key={selectedYear}>
          {itemsByYear[selectedYear]?.map((item) => (
            <li key={`${item.date}-${item.title}`}>
              <time dateTime={item.date}>{formatMonth(item.date)}</time>
              <div className="home-timeline-entry">
                <h3>
                  {item.link ? (
                    <a href={item.link} target="_blank" rel="noreferrer">
                      {item.title}
                      <span className="timeline-arrow" aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    item.title
                  )}
                </h3>
                {item.detail ? <p>{item.detail}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
