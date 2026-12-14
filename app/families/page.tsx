"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Menu from "../menu";
import { errorMessage, getJson, postJson } from "@/lib/desk-api";
import { AREAS } from "@/lib/ration-desk";
import type { Family, Status } from "@/lib/ration-desk";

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

function toNumber(text: string): number {
  return text.trim() === "" ? Number.NaN : Number(text);
}

async function loadFamilies(): Promise<Family[]> {
  const data = await getJson<{ families: Family[] }>("/api/families");
  return data.families;
}

export default function FamiliesPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setListError("");

    loadFamilies()
      .then((rows) => {
        if (active) setFamilies(rows);
      })
      .catch((reason) => {
        if (active) {
          setFamilies([]);
          setListError(errorMessage(reason));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function update(field: keyof FormState) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSavedMessage("");

    const savedName = form.name.trim();

    try {
      const result = await postJson<{ status: Status }>("/api/families", {
        name: form.name,
        cnic: form.cnic,
        phone: form.phone,
        area: form.area,
        members: toNumber(form.members),
        income: toNumber(form.income),
      });

      setSavedMessage(`${savedName} saved: ${STATUS_LABEL[result.status]}`);
      setForm(EMPTY_FORM);
      setReloadKey((value) => value + 1);
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Menu current="/families" />
      <main>
        <h1>Families</h1>
        <p className="lead">Register a family. The list shows each CNIC masked.</p>

        <section className="panel">
          <h2>Register a family</h2>
          <form onSubmit={handleSubmit}>
            <div className="fields">
              <p>
                <label htmlFor="name">Head of family</label>
                <br />
                <input id="name" value={form.name} onChange={update("name")} />
              </p>
              <p>
                <label htmlFor="cnic">CNIC</label>
                <br />
                <input id="cnic" placeholder="42101-1234567-1" value={form.cnic} onChange={update("cnic")} />
              </p>
              <p>
                <label htmlFor="phone">Phone</label>
                <br />
                <input id="phone" placeholder="03001234567" value={form.phone} onChange={update("phone")} />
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
                <input id="income" type="number" min={0} step={1} value={form.income} onChange={update("income")} />
              </p>
            </div>
            <p>
              <button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save family"}
              </button>
            </p>
          </form>

          {error !== "" ? <p role="alert">{error}</p> : null}
          {savedMessage !== "" ? <p role="status">{savedMessage}</p> : null}
        </section>

        <section className="panel">
          <h2>Saved families</h2>
          {loading ? <p role="status">Loading families…</p> : null}
          {listError !== "" ? (
            <>
              <p role="alert">{listError}</p>
              <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
                Try again
              </button>
            </>
          ) : null}
          {!loading && listError === "" && families.length === 0 ? <p>No families saved yet.</p> : null}
          {!loading && families.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Head of family</th>
                  <th>CNIC</th>
                  <th>Phone</th>
                  <th>Area</th>
                  <th>Members</th>
                  <th>Income</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {families.map((family, index) => (
                  <tr key={`${family.cnic}-${index}`}>
                    <td>{family.name}</td>
                    <td>{family.cnic}</td>
                    <td>{family.phone}</td>
                    <td>{family.area}</td>
                    <td>{family.members}</td>
                    <td>Rs {family.income}</td>
                    <td>
                      <span className={`badge badge-${family.status}`}>{STATUS_LABEL[family.status]}</span>
                    </td>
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
