"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Menu from "../menu";
import { AREAS, createRationDesk, maskCnic } from "@/lib/ration-desk";
import type { Family, RationDesk, ReviewDecision, Status } from "@/lib/ration-desk";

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
  area: AREAS[0] as string,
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
  const [editing, setEditing] = useState<string | null>(null); // CNIC of the family being edited
  const [listError, setListError] = useState("");
  const [listMessage, setListMessage] = useState("");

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
    const details = {
      name: form.name,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    };
    const result =
      editing === null ? desk.registerFamily({ ...details, cnic: form.cnic }) : desk.editFamily(editing, details);

    setListError("");
    setListMessage("");
    if (!result.ok) {
      setError(result.error);
      setSavedMessage("");
      return;
    }

    remember(desk);
    setError("");
    setSavedMessage(`${savedName} ${editing === null ? "saved" : "updated"}: ${STATUS_LABEL[result.status]}`);
    stopEditing();
  }

  function remember(nextDesk: RationDesk) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDesk.getData()));
    setFamilies(familiesOf(nextDesk));
  }

  function stopEditing() {
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  function startEditing(family: Family) {
    setEditing(family.cnic);
    setForm({
      name: family.name,
      cnic: "",
      phone: family.phone,
      area: family.area,
      members: String(family.members),
      income: String(family.income),
    });
    setError("");
    setSavedMessage("");
    setListError("");
    setListMessage("");
    window.scrollTo(0, 0);
  }

  function handleReview(family: Family, decision: ReviewDecision) {
    if (!desk) return;

    const result = desk.reviewFamily(family.cnic, decision);
    setError("");
    setSavedMessage("");
    if (!result.ok) {
      setListError(result.error);
      setListMessage("");
      return;
    }

    remember(desk);
    setListError("");
    setListMessage(`${family.name} ${decision === "approve" ? "approved" : "rejected"}: ${STATUS_LABEL[result.status]}`);
  }

  return (
    <>
      <Menu current="/families" />
      <main>
        <h1>Families</h1>
        <p className="lead">Register a family, edit its details, or decide on families in review.</p>

        <section className="panel">
          <h2>{editing === null ? "Register a family" : "Edit family"}</h2>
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
                {editing === null ? (
                  <input id="cnic" placeholder="42101-1234567-1" value={form.cnic} onChange={update("cnic")} />
                ) : (
                  <input id="cnic" value={maskCnic(editing)} disabled />
                )}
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
            <p className="actions">
              <button type="submit" disabled={desk === null}>
                {editing === null ? "Save family" : "Save changes"}
              </button>
              {editing !== null ? (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    stopEditing();
                    setError("");
                  }}
                >
                  Cancel
                </button>
              ) : null}
            </p>
          </form>

          {error !== "" ? <p role="alert">{error}</p> : null}
          {savedMessage !== "" ? <p role="status">{savedMessage}</p> : null}
        </section>

        <section className="panel">
          <h2>Saved families</h2>
          {listError !== "" ? <p role="alert">{listError}</p> : null}
          {listMessage !== "" ? <p role="status">{listMessage}</p> : null}
          {families.length === 0 ? (
            <p>No families saved yet.</p>
          ) : (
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {families.map((family) => (
                  <tr key={family.cnic}>
                    <td>{family.name}</td>
                    <td>{maskCnic(family.cnic)}</td>
                    <td>{family.phone}</td>
                    <td>{family.area}</td>
                    <td>{family.members}</td>
                    <td>Rs {family.income}</td>
                    <td>
                      <span className={`badge badge-${family.status}`}>{STATUS_LABEL[family.status]}</span>
                    </td>
                    <td>
                      <div className="actions">
                        <button type="button" className="secondary" onClick={() => startEditing(family)}>
                          Edit
                        </button>
                        {family.status === "review" ? (
                          <>
                            <button type="button" onClick={() => handleReview(family, "approve")}>
                              Approve
                            </button>
                            <button type="button" className="danger" onClick={() => handleReview(family, "reject")}>
                              Reject
                            </button>
                          </>
                        ) : null}
                      </div>
                    </td>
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
