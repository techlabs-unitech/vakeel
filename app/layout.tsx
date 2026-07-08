import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Vakeel360 — verified lawyers, on demand",
  description: "Practo for lawyers: find and book Bar Council–verified lawyers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-stone-900">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
