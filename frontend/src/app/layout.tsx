import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Gris Rolim | Psicóloga",
  description: "Espaço dedicado ao autoconhecimento e bem-estar emocional através da psicologia ética e acolhedora.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="scroll-smooth font-sans">
      <body className={`${inter.className} bg-cream text-taupe-text antialiased min-h-screen flex flex-col`}>
        {children}
      </body>
    </html>
  );
}
