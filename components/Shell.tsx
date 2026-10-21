"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LEARN, REFERENCE, SOCIAL } from "@/lib/nav";
import ThemeToggle from "./ThemeToggle";
import BrandMark from "./BrandMark";

export default function Shell({ children, vintage }: { children: ReactNode; vintage: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const link = (href: string, label: string) => (
    <li key={href}>
      <Link href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>
    </li>
  );

  return (
    <div className="shell" data-nav-open={open}>
      <a className="skip-link" href="#content">Skip to content</a>
      <header className="topbar">
        <Link href="/" className="brand-name" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8 }}><BrandMark size={22} />EnviroSocial Canada</Link>
        <button className="menu-btn" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
          {open ? "Close" : "Menu"}
        </button>
      </header>
      <nav className="rail" id="site-nav" aria-label="Modules" onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <Link href="/" className="brand">
          <span className="brand-name brand-row"><BrandMark size={28} />EnviroSocial Canada</span>
          <span className="brand-sub">Canada’s environment, economy and society, in data</span>
          <span className="brand-credit">Created by Jean Alegue, PhD</span>
        </Link>
        <ul className="nav">
          {link("/", "Overview")}
        </ul>
        <p className="nav-group">Environment and economy</p>
        <ul className="nav">{LEARN.map((n) => link(n.href, n.label))}</ul>
        <p className="nav-group">Social conditions</p>
        <ul className="nav">{SOCIAL.map((n) => link(n.href, n.label))}</ul>
        <p className="nav-group">Reference</p>
        <ul className="nav">{REFERENCE.map((n) => link(n.href, n.label))}</ul>
        <div className="rail-foot">
          <ThemeToggle />
          <span>Data built {vintage}</span>
        </div>
      </nav>
      <main className="main" id="content">{children}</main>
    </div>
  );
}
