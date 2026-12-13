import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>
        <Link href="/families">Families</Link>
      </p>
      <p>
        <Link href="/stock">Stock</Link>
      </p>
      <p>
        <Link href="/distribution">Distribution</Link>
      </p>
      <p>
        <Link href="/report">Report</Link>
      </p>
    </main>
  );
}
