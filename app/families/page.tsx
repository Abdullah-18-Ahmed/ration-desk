"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Menu from "../menu";
import { errorMessage, getJson, postJson } from "@/lib/desk-api";
import { AREAS, maskCnic } from "@/lib/ration-desk";
import type { Family, ReviewDecision, Status } from "@/lib/ration-desk";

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

function toNumber(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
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
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [listMessage, setListMessage] = useState("");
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

  function stopEditing() {
    setEditing(null);
    setForm(EMPTY_FORM);
  }

  function startEditing(family: Family) {
    const masked = maskCnic(family.cnic);
    setEditing(masked);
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSavedMessage("");
    setListError("");
    setListMessage("");

    const savedName = form.name.trim();
    const details = {
      name: form.name,
      phone: form.phone,
      area: form.area,
      members: toNumber(form.members),
      income: toNumber(form.income),
    };

    try {
      const result = await postJson<{ status: Status }>(
        "/api/families",
        editing === null ? { ...details, cnic: form.cnic } : { ...details, cnic: editing, action: "edit" },
      );

      setSavedMessage(`${savedName} ${editing === null ? "saved" : "updated"}: ${STATUS_LABEL[result.status]}`);
      stopEditing();
      setReloadKey((value) => value + 1);
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setSaving(false);
    }
  }

  async function handleReview(family: Family, decision: ReviewDecision) {
    setSaving(true);
    setError("");
    setSavedMessage("");
    setListError("");
    setListMessage("");

    try {
      const result = await postJson<{ status: Status }>("/api/families", {
        action: "review",
        cnic: maskCnic(family.cnic),
        decision,
      });

      setListMessage(
        `${family.name} ${decision === "approve" ? "approved" : "rejected"}: ${STATUS_LABEL[result.status]}`,
      );
      setReloadKey((value) => value + 1);
    } catch (reason) {
      setListError(errorMessage(reason));
    } finally {
      setSaving(false);
    }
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
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : editing === null ? "Save family" : "Save changes"}
              </button>
              {editing !== null ? (
                <button
                  type="button"
                  className="secondary"
                  disabled={saving}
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
          {loading ? <p role="status">Loading families...</p> : null}
          {listError !== "" ? (
            <>
              <p role="alert">{listError}</p>
              <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
                Try again
              </button>
            </>
          ) : null}
          {listMessage !== "" ? <p role="status">{listMessage}</p> : null}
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {families.map((family, index) => (
                  <tr key={`${family.cnic}-${index}`}>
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
                        <button type="button" className="secondary" disabled={saving} onClick={() => startEditing(family)}>
                          Edit
                        </button>
                        {family.status === "review" ? (
                          <>
                            <button type="button" disabled={saving} onClick={() => handleReview(family, "approve")}>
                              Approve
                            </button>
                            <button
                              type="button"
                              className="danger"
                              disabled={saving}
                              onClick={() => handleReview(family, "reject")}
                            >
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
          ) : null}
        </section>
      </main>
    </>
  );
}
