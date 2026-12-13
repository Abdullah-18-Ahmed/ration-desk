"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Menu from "../menu";
import { ITEMS, createRationDesk, packageFor } from "@/lib/ration-desk";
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

const EMPTY_TOTALS: Record<Item, string> = {
  flour: "",
  rice: "",
  sugar: "",
  oil: "",
  daal: "",
};

const SMALL_PACKAGE = packageFor(1);
const LARGE_PACKAGE = packageFor(5);

function toNumber(text: string): number {
  return text.trim() === "" ? Number.NaN : Number(text);
}

export default function StockPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [amounts, setAmounts] = useState<Record<Item, number> | null>(null);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [totals, setTotals] = useState<Record<Item, string>>(EMPTY_TOTALS);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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
    const nextDesk = createRationDesk(savedData);
    setDesk(nextDesk);
    setAmounts(nextDesk.getStock());
  }, []);

  function remember(nextDesk: RationDesk) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDesk.getData()));
    setAmounts(nextDesk.getStock());
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!desk) return;

    const result = desk.addStock(item, toNumber(quantity));
    if (!result.ok) {
      setError(result.error);
      setMessage("");
      return;
    }

    remember(desk);
    setError("");
    setMessage(`${LABEL[item]} now ${desk.getStock()[item]} ${UNIT[item]}.`);
    setQuantity("");
  }

  function updateTotal(field: Item) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      setTotals((current) => ({ ...current, [field]: event.target.value }));
    };
  }

  function handleCorrect(event: FormEvent<HTMLFormElement>, field: Item) {
    event.preventDefault();
    if (!desk) return;

    const result = desk.correctStock(field, toNumber(totals[field]));
    if (!result.ok) {
      setError(result.error);
      setMessage("");
      return;
    }

    remember(desk);
    setError("");
    setMessage(`${LABEL[field]} total set to ${desk.getStock()[field]} ${UNIT[field]}.`);
    setTotals((current) => ({ ...current, [field]: "" }));
  }

  const lowItems = desk ? desk.getLowStockItems() : [];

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
              <button type="submit" disabled={desk === null}>
                Add stock
              </button>
            </p>
          </form>

          {error !== "" ? <p role="alert">{error}</p> : null}
          {message !== "" ? <p role="status">{message}</p> : null}
        </section>

        <section className="panel">
          <h2>Current stock</h2>
          {desk !== null ? (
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
                    {amounts === null ? 0 : amounts[name]} {UNIT[name]}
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
                      <button type="submit" disabled={desk === null}>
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
