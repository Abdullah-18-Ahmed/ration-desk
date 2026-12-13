"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Menu from "../menu";
import { ITEMS, createRationDesk, maskCnic } from "@/lib/ration-desk";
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

type Distribution = {
  cnic: string;
  date: string;
  slip: string;
  items: Record<Item, number>;
};

function todayLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function distributionsOf(desk: RationDesk): Distribution[] {
  const data = desk.getData() as { distributions?: Distribution[] };
  return Array.isArray(data.distributions) ? data.distributions : [];
}

function describePackage(pkg: Record<Item, number>): string {
  return ITEMS.map((item) => `${LABEL[item]} ${pkg[item]} ${UNIT[item]}`).join(", ");
}

export default function DistributionPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [today, setToday] = useState("");
  const [cnic, setCnic] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [rations, setRations] = useState<Distribution[]>([]);

  useEffect(() => {
    const date = todayLocal();
    setToday(date);

    let savedData: unknown;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      try {
        savedData = JSON.parse(raw);
      } catch {
        savedData = undefined;
      }
    }
    const nextDesk = createRationDesk(savedData);
    setDesk(nextDesk);
    setRations(distributionsOf(nextDesk).filter((entry) => entry.date === date));
  }, []);

  function handleGive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!desk) return;

    const result = desk.distribute(cnic, today);
    if (!result.ok) {
      setError(result.error);
      setMessage("");
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    setError("");
    setMessage(`Slip ${result.slip}: ${describePackage(result.package)} given.`);
    setCnic("");
    setRations(distributionsOf(desk).filter((entry) => entry.date === today));
  }

  return (
    <>
      <Menu current="/distribution" />
      <main>
        <h1>Distribution</h1>
        <p className="lead">Give one ration to an eligible family. The date is always today.</p>

        <section className="panel">
          <h2>Give a ration</h2>
          <form onSubmit={handleGive}>
            <div className="fields">
              <p>
                <label htmlFor="cnic">Family CNIC</label>
                <br />
                <input
                  id="cnic"
                  placeholder="42101-1234567-1"
                  value={cnic}
                  onChange={(event) => setCnic(event.target.value)}
                />
              </p>
              <p>
                <strong>Date:</strong>
                <br />
                {today}
              </p>
            </div>
            <p>
              <button type="submit" disabled={desk === null || today === ""}>
                Give ration
              </button>
            </p>
          </form>

          {error !== "" ? <p role="alert">{error}</p> : null}
          {message !== "" ? <p role="status">{message}</p> : null}
        </section>

        <section className="panel">
          <h2>Today&apos;s rations</h2>
          {rations.length === 0 ? (
            <p>No rations given today.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Slip</th>
                  <th>Family CNIC</th>
                </tr>
              </thead>
              <tbody>
                {rations.map((entry) => (
                  <tr key={entry.slip}>
                    <td>{entry.slip}</td>
                    <td>{maskCnic(entry.cnic)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </>
  );
}
