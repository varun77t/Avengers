import type { Metadata, Viewport } from "next";
import { Anton, Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import { STORE } from "@/data/store";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500"] });
const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: `${STORE.brand} — ${STORE.collection}`,
  description: `${STORE.collection}: eight pieces on one rail. Scroll, take one off, turn it around.`,
};

export const viewport: Viewport = {
  themeColor: "#e8e5df",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${instrument.variable} ${jetbrains.variable} ${anton.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
