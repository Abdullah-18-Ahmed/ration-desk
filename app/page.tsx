"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Menu from "./menu";
import { errorMessage, getJson } from "@/lib/desk-api";
import type { HomeSummary, Item } from "@/lib/ration-desk";

const LABEL: Record<Item, string> = {
  flour: "Flour",
  rice: "Rice",
  sugar: "Sugar",
  oil: "Oil",
  daal: "Daal",
};

function todayLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function describeLow(items: Item[]): string {
  if (items.length === 0) return "No item is running low";
  return `Running low: ${items.map((item) => LABEL[item]).join(", ")}`;
}

async function loadSummary(): Promise<HomeSummary> {
  const data = await getJson<{ summary: HomeSummary }>(`/api/home?today=${todayLocal()}`);
  return data.summary;
}

export default function Home() {
  const [summary, setSummary] = useState<HomeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    loadSummary()
      .then((next) => {
        if (active) setSummary(next);
      })
      .catch((reason) => {
        if (active) {
          setSummary(null);
          setError(errorMessage(reason));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  return (
    <>
      <Menu current="/" />
      <main>
        <h1>Ration Desk</h1>
        <p className="lead">Today at the welfare desk.</p>

        {loading ? <p role="status">Loading the desk…</p> : null}
        {error !== "" ? (
          <section className="panel">
            <p role="alert">{error}</p>
            <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
              Try again
            </button>
          </section>
        ) : null}

        <div className="cards">
          <Link className="card" href="/families">
            <h2>Families</h2>
            <span className="stat">{summary ? summary.familiesRegistered : "…"}</span>
            <p>Families registered</p>
          </Link>
          <Link className="card" href="/stock">
            <h2>Stock</h2>
            <span className="stat">{summary ? summary.lowStockItems.length : "…"}</span>
            <p>{summary ? describeLow(summary.lowStockItems) : "Items running low"}</p>
          </Link>
          <Link className="card" href="/distribution">
            <h2>Distribution</h2>
            <span className="stat">{summary ? summary.rationsToday : "…"}</span>
            <p>Rations given today</p>
          </Link>
          <Link className="card" href="/report">
            <h2>Report</h2>
            <p>Monthly numbers, families not served and the CSV download.</p>
          </Link>
        </div>
      </main>
    </>
  );
}
