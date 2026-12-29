import { getCollection } from "astro:content";
export async function catalog() {
  const all = (await getCollection("products", (p) => p.data.published)).sort(
    (a, b) => a.data.order - b.data.order,
  );
  return {
    all,
    dry: all.filter((p) => p.data.category === "seco"),
    water: all.filter((p) => p.data.category === "agua"),
  };
}
