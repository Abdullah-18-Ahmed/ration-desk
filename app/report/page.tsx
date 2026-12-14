"use client";

import { useEffect, useState } from "react";
import Menu from "../menu";
import { errorMessage, getJson } from "@/lib/desk-api";
import { AREAS, ITEMS } from "@/lib/ration-desk";
import type { Area, Item } from "@/lib/ration-desk";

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

type ReportView = {
  familiesServed: number;
  byArea: Record<Area, number>;
  stockUsed: Record<Item, number>;
  notServed: { name: string; cnic: string }[];
};

function thisMonthLocal(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

async function loadReport(month: string): Promise<ReportView> {
  const data = await getJson<{ report: ReportView }>(`/api/report?month=${encodeURIComponent(month)}`);
  return data.report;
}

export default function ReportPage() {
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<ReportView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setMonth(thisMonthLocal());
  }, []);

  useEffect(() => {
    if (month === "") return;

    let active = true;
    setLoading(true);
    setError("");

    loadReport(month)
      .then((next) => {
        if (active) setReport(next);
      })
      .catch((reason) => {
        if (active) {
          setReport(null);
          setError(errorMessage(reason));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [month, reloadKey]);

  async function handleDownload() {
    if (month === "") return;

    setDownloading(true);
    setDownloadError("");

    try {
      const response = await fetch(`/api/report/csv?month=${encodeURIComponent(month)}`, { cache: "no-store" });
      if (!response.ok) {
        let message = "Could not download the report.";
        try {
          const body = (await response.json()) as { error?: string };
          if (body.error) message = body.error;
        } catch {
          // Keep the clear default message.
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `report-${month}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (reason) {
      setDownloadError(errorMessage(reason));
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <Menu current="/report" />
      <main>
        <h1>Monthly report</h1>
        <p className="lead">Pick a month to see who was helped and what was used.</p>

        <section className="panel">
          <p>
            <label htmlFor="month">Month</label>
            <br />
            <input id="month" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
          </p>
          <button type="button" onClick={handleDownload} disabled={downloading || month === "" || report === null}>
            {downloading ? "Downloading…" : "Download CSV"}
          </button>
          {downloadError !== "" ? <p role="alert">{downloadError}</p> : null}
        </section>

        {loading ? <p role="status">Loading the report…</p> : null}
        {error !== "" ? (
          <section className="panel">
            <p role="alert">{error}</p>
            <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
              Try again
            </button>
          </section>
        ) : null}
        {!loading && error === "" && report === null ? <p>Pick a month to see the report.</p> : null}

        {report !== null ? (
          <>
            <section className="panel">
              <h2>Families served</h2>
              <span className="stat">{report.familiesServed}</span>
            </section>

            <section className="panel">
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
            </section>

            <section className="panel">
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
            </section>

            <section className="panel">
              <h2>Eligible families not served</h2>
              {report.notServed.length === 0 ? (
                <p>Every eligible family was served.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Head of family</th>
                      <th>CNIC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.notServed.map((entry, index) => (
                      <tr key={`${entry.cnic}-${index}`}>
                        <td>{entry.name}</td>
                        <td>{entry.cnic}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </>
        ) : null}
      </main>
    </>
  );
}
