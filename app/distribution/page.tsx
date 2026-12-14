"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Menu from "../menu";
import { errorMessage, getJson, postJson } from "@/lib/desk-api";
import { ITEMS } from "@/lib/ration-desk";
import type { Item } from "@/lib/ration-desk";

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

type RationRow = { slip: string; cnic: string };

function todayLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function describePackage(pkg: Record<Item, number>): string {
  return ITEMS.map((item) => `${LABEL[item]} ${pkg[item]} ${UNIT[item]}`).join(", ");
}

async function loadRations(date: string): Promise<RationRow[]> {
  const data = await getJson<{ rations: RationRow[] }>(`/api/distribution?date=${encodeURIComponent(date)}`);
  return data.rations;
}

export default function DistributionPage() {
  const [today, setToday] = useState("");
  const [cnic, setCnic] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [rations, setRations] = useState<RationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const date = todayLocal();
    setToday(date);

    let active = true;
    setLoading(true);
    setLoadError("");

    loadRations(date)
      .then((rows) => {
        if (active) setRations(rows);
      })
      .catch((reason) => {
        if (active) {
          setRations([]);
          setLoadError(errorMessage(reason));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  async function handleGive(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const result = await postJson<{ slip: string; package: Record<Item, number> }>("/api/distribution", {
        cnic,
        date: today,
      });

      setMessage(`Slip ${result.slip}: ${describePackage(result.package)} given.`);
      setCnic("");
      setReloadKey((value) => value + 1);
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setSaving(false);
    }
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
                {today === "" ? "…" : today}
              </p>
            </div>
            <p>
              <button type="submit" disabled={saving || today === ""}>
                {saving ? "Giving…" : "Give ration"}
              </button>
            </p>
          </form>

          {error !== "" ? <p role="alert">{error}</p> : null}
          {message !== "" ? <p role="status">{message}</p> : null}
        </section>

        <section className="panel">
          <h2>Today&apos;s rations</h2>
          {loading ? <p role="status">Loading today&apos;s rations…</p> : null}
          {loadError !== "" ? (
            <>
              <p role="alert">{loadError}</p>
              <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
                Try again
              </button>
            </>
          ) : null}
          {!loading && loadError === "" && rations.length === 0 ? <p>No rations given today.</p> : null}
          {!loading && rations.length > 0 ? (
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
                    <td>{entry.cnic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </section>
      </main>
    </>
  );
}
