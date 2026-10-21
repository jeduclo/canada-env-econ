import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource-variable/source-serif-4/opsz.css";
import "@fontsource-variable/source-serif-4/opsz-italic.css";
import "./globals.css";
import Shell from "@/components/Shell";
import catalogue from "@/public/data/catalogue.json";

export const metadata: Metadata = {
  authors: [{ name: "Jean Alegue, PhD" }],
  title: { default: "EnviroSocial Canada — Canada’s environment, economy and society in data", template: "%s · EnviroSocial Canada" },
  description:
    "A teaching dashboard on Canada built on official open data: greenhouse gases, carbon pricing, electricity, air quality and climate, plus food insecurity, poverty, inequality, housing, homelessness and food banks.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e8eeeb" },
    { media: "(prefers-color-scheme: dark)", color: "#161c1a" },
  ],
};

// Applies a saved theme before first paint to avoid a flash.
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell vintage={catalogue.vintage}>{children}</Shell>
      </body>
    </html>
  );
}
