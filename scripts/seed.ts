import { config } from "dotenv";

import { getDb } from "../src/lib/db";
import { desserts } from "../src/lib/db/schema";

config({ path: ".env.local" });
config({ path: ".env" });

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL não encontrada. Configure o .env.local antes de rodar o seed.");
  process.exit(1);
}

const db = getDb();

const catalog = [
  {
    name: "Panna cotta com calda de morango",
    priceCents: 10000,
    serves: "10 a 16 pessoas",
    pan: "24 x 10",
    imageUrl: "/images/panna-cotta.png",
    description: "Tamanho G",
  },
  {
    name: "Pudim de leite condensado",
    priceCents: 8000,
    serves: "10 a 16 pessoas",
    pan: "24 x 10",
    imageUrl: "/images/pudim.png",
    description: "Tamanho G",
  },
  {
    name: "Brigadeirão",
    priceCents: 12000,
    serves: "10 a 16 pessoas",
    pan: "26 x 10",
    imageUrl: "/images/brigadeirao.png",
    description: "Tamanho G",
  },
  {
    name: "Manjar de coco com calda de ameixa",
    priceCents: 12000,
    serves: "10 a 16 pessoas",
    pan: "26 x 10",
    imageUrl: "/images/manjar.png",
    description: "Tamanho G",
  },
  {
    name: "Mousse de leite Ninho com calda de morango",
    priceCents: 12000,
    serves: "8 a 10 pessoas",
    pan: "27 x 14 x 10,3",
    imageUrl: "/images/mousse.png",
    description: "Tamanho G",
  },
  {
    name: "Delícia de abacaxi com creme belga e merengue",
    priceCents: 9000,
    serves: "8 a 10 pessoas",
    pan: "27 x 14 x 10,3",
    imageUrl: "/images/abacaxi.png",
    description: "Tamanho G",
  },
];

async function main() {
  for (const item of catalog) {
    await db
      .insert(desserts)
      .values(item)
      .onConflictDoUpdate({
        target: desserts.name,
        set: {
          priceCents: item.priceCents,
          serves: item.serves,
          pan: item.pan,
          imageUrl: item.imageUrl,
          description: item.description,
          active: true,
        },
      });
  }
  console.log(`Catálogo sincronizado: ${catalog.length} sobremesas.`);
}

main().catch((error) => {
  console.error("Falha ao aplicar o seed:", error);
  process.exit(1);
});
