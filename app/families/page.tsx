"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { AREAS, createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { Family, RationDesk, Status } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

const STATUS_LABEL: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not eligible",
};

const EMPTY_FORM = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

type FormState = typeof EMPTY_FORM;

function familiesOf(desk: RationDesk): Family[] {
  const data = desk.getData() as { families?: Family[] };
  return Array.isArray(data.families) ? data.families : [];
}

function toNumber(text: string): number {
  return text.trim() === "" ? Number.NaN : Number(text);
}

export default function FamiliesPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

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
    setFamilies(familiesOf(nextDesk));
  }, []);

  function update(field: keyof FormState) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!desk) return;

    const savedName = form.name.trim();
    const result = desk.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    });

    if (!result.ok) {
      setError(result.error);
      setSavedMessage("");
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    setError("");
    setSavedMessage(`${savedName} saved: ${STATUS_LABEL[result.status]}`);
    setFamilies(familiesOf(desk));
    setForm(EMPTY_FORM);
  }

  return (
    <main>
      <p>
        <Link href="/">Home</Link>
      </p>
      <h1>Families</h1>
      <p>Register a family. Only the head of the family&apos;s name is shown in the list with a masked CNIC.</p>

      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="name">Head of family</label>
          <br />
          <input id="name" value={form.name} onChange={update("name")} />
        </p>
        <p>
          <label htmlFor="cnic">CNIC</label>
          <br />
          <input
            id="cnic"
            placeholder="42101-1234567-1"
            value={form.cnic}
            onChange={update("cnic")}
          />
        </p>
        <p>
          <label htmlFor="phone">Phone</label>
          <br />
          <input
            id="phone"
            placeholder="03001234567"
            value={form.phone}
            onChange={update("phone")}
          />
        </p>
        <p>
          <label htmlFor="area">Area</label>
          <br />
          <select id="area" value={form.area} onChange={update("area")}>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="members">Family members</label>
          <br />
          <input
            id="members"
            type="number"
            min={1}
            max={20}
            step={1}
            value={form.members}
            onChange={update("members")}
          />
        </p>
        <p>
          <label htmlFor="income">Monthly income (rupees)</label>
          <br />
          <input
            id="income"
            type="number"
            min={0}
            step={1}
            value={form.income}
            onChange={update("income")}
          />
        </p>
        <p>
          <button type="submit" disabled={desk === null}>
            Save family
          </button>
        </p>
      </form>

      {error !== "" ? <p role="alert">{error}</p> : null}
      {savedMessage !== "" ? <p role="status">{savedMessage}</p> : null}

      <h2>Saved families</h2>
      {families.length === 0 ? (
        <p>No families saved yet.</p>
      ) : (
        <ul>
          {families.map((family) => (
            <li key={family.cnic}>
              {family.name} | {maskCnic(family.cnic)} | {family.phone} | {family.area} |{" "}
              {family.members} members | Rs {family.income} | {STATUS_LABEL[family.status]}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
