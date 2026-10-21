import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <header className="page-head">
        <h1 className="page-title">This page isn’t in the atlas</h1>
        <p className="dek">Check the address, or go back to the <Link href="/">overview</Link> to pick a module.</p>
      </header>
    </div>
  );
}
