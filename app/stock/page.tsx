"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Menu from "../menu";
import { errorMessage, getJson, postJson } from "@/lib/desk-api";
import { ITEMS, packageFor } from "@/lib/ration-desk";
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

const EMPTY_TOTALS: Record<Item, string> = {
  flour: "",
  rice: "",
  sugar: "",
  oil: "",
  daal: "",
};

const SMALL_PACKAGE = packageFor(1);
const LARGE_PACKAGE = packageFor(5);

type StockData = { stock: Record<Item, number>; low: Item[] };

function toNumber(text: string): number {
  return text.trim() === "" ? Number.NaN : Number(text);
}

async function loadStock(): Promise<StockData> {
  return getJson<StockData>("/api/stock");
}

export default function StockPage() {
  const [amounts, setAmounts] = useState<Record<Item, number> | null>(null);
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [totals, setTotals] = useState<Record<Item, string>>(EMPTY_TOTALS);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    loadStock()
      .then((data) => {
        if (active) {
          setAmounts(data.stock);
          setLowItems(data.low);
        }
      })
      .catch((reason) => {
        if (active) {
          setAmounts(null);
          setLowItems([]);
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

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await postJson<unknown>("/api/stock", {
        action: "add",
        item,
        quantity: toNumber(quantity),
      });
      const next = await loadStock();
      setAmounts(next.stock);
      setLowItems(next.low);
      setMessage(`${LABEL[item]} now ${next.stock[item]} ${UNIT[item]}.`);
      setQuantity("");
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  function updateTotal(field: Item) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setTotals((current) => ({ ...current, [field]: event.target.value }));
    };
  }

  async function handleCorrect(event: FormEvent<HTMLFormElement>, field: Item) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      await postJson<unknown>("/api/stock", {
        action: "correct",
        item: field,
        quantity: toNumber(totals[field]),
      });
      const next = await loadStock();
      setAmounts(next.stock);
      setLowItems(next.low);
      setMessage(`${LABEL[field]} total set to ${next.stock[field]} ${UNIT[field]}.`);
      setTotals((current) => ({ ...current, [field]: "" }));
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Menu current="/stock" />
      <main>
        <h1>Stock</h1>
        <p className="lead">Add stock when a delivery arrives, or correct a wrong total.</p>

        <section className="panel">
          <h2>Add stock</h2>
          <form onSubmit={handleAdd}>
            <div className="fields">
              <p>
                <label htmlFor="item">Item</label>
                <br />
                <select
                  id="item"
                  value={item}
                  onChange={(event) => setItem(event.target.value as Item)}
                >
                  {ITEMS.map((name) => (
                    <option key={name} value={name}>
                      {LABEL[name]}
                    </option>
                  ))}
                </select>
              </p>
              <p>
                <label htmlFor="quantity">Quantity ({UNIT[item]})</label>
                <br />
                <input
                  id="quantity"
                  type="number"
                  min={1}
                  step={1}
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                />
              </p>
            </div>
            <p>
              <button type="submit" disabled={busy || amounts === null}>
                {busy ? "Saving…" : "Add stock"}
              </button>
            </p>
          </form>

          {error !== "" ? <p role="alert">{error}</p> : null}
          {message !== "" ? <p role="status">{message}</p> : null}
        </section>

        <section className="panel">
          <h2>Current stock</h2>
          {loading ? <p role="status">Loading stock…</p> : null}
          {loadError !== "" ? (
            <>
              <p role="alert">{loadError}</p>
              <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
                Try again
              </button>
            </>
          ) : null}
          {!loading && loadError === "" ? (
            lowItems.length === 0 ? (
              <p>No items are running low.</p>
            ) : (
              <p>
                <strong>Running low:</strong> {lowItems.map((name) => LABEL[name]).join(", ")}
              </p>
            )
          ) : null}

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
                <th>Correct total</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((name) => (
                <tr key={name}>
                  <td>
                    {LABEL[name]} {lowItems.includes(name) ? <span className="badge badge-review">Low</span> : null}
                  </td>
                  <td>
                    {amounts === null ? "…" : amounts[name]} {UNIT[name]}
                  </td>
                  <td>
                    <form onSubmit={(event) => handleCorrect(event, name)}>
                      <input
                        aria-label={`New total for ${LABEL[name]} in ${UNIT[name]}`}
                        type="number"
                        min={0}
                        step={1}
                        value={totals[name]}
                        onChange={updateTotal(name)}
                      />
                      <button type="submit" disabled={busy || amounts === null}>
                        Save total
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>Ration packages</h2>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Small (1 to 4 members)</th>
                <th>Large (5 to 20 members)</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((name) => (
                <tr key={name}>
                  <td>{LABEL[name]}</td>
                  <td>
                    {SMALL_PACKAGE[name]} {UNIT[name]}
                  </td>
                  <td>
                    {LARGE_PACKAGE[name]} {UNIT[name]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
