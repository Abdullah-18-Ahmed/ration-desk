"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AREAS, ITEMS, createRationDesk, maskCnic, monthlyReportCsv } from "@/lib/ration-desk";
import type { Item, RationDesk } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

const LABEL: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

const UNIT: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function thisMonthLocal(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function saveFile(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ReportPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [month, setMonth] = useState("");

  useEffect(() => {
    let savedData: unknown;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      try {
        savedData = JSON.parse(raw);
      } catch {
        savedData = undefined;
      }
    }
    setDesk(createRationDesk(savedData));
    setMonth(thisMonthLocal());
  }, []);

  function handleDownload() {
    if (!desk || month === "") return;
    const { fileName, csv } = monthlyReportCsv(desk, month);
    saveFile(fileName, csv);
  }

  const report = desk && month !== "" ? desk.getMonthlyReport(month) : null;

  return (
    <main>
      <p>
        <Link href="/">Home</Link>
      </p>
      <h1>Monthly report</h1>

      <p>
        <label htmlFor="month">Month</label>
        <br />
        <input id="month" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
      </p>
      <p>
        <button type="button" onClick={handleDownload} disabled={report === null}>
          Download CSV
        </button>
      </p>

      {desk === null || report === null ? (
        <p>Pick a month to see the report.</p>
      ) : (
        <>
          <h2>Families served</h2>
          <p>{report.familiesServed}</p>

          <h2>Families by area</h2>
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Families</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area}>
                  <td>{area}</td>
                  <td>{report.byArea[area]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Items used</h2>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Used</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{LABEL[item]}</td>
                  <td>
                    {report.stockUsed[item]} {UNIT[item]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Eligible families not served</h2>
          {report.notServed.length === 0 ? (
            <p>Every eligible family was served.</p>
          ) : (
            <ul>
              {report.notServed.map((cnic) => (
                <li key={cnic}>
                  {desk.getFamily(cnic)?.name} | {maskCnic(cnic)}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
