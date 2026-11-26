import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Sobremesas da Paula | Gestão de encomendas",
  description: "Controle de encomendas, pagamentos e clientes das Sobremesas da Paula.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
