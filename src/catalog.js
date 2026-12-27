import milk from "./milk.webp";
import ghee from "./ghee.webp";
import curd from "./curd.webp";

export const products = [
  {
    id: "half",
    title: "Fresh Cow Milk",
    size: "500 ml",
    price: 35,
    image: milk,
    scale: 0.76,
  },
  { id: "full", title: "Fresh Cow Milk", size: "1 L", price: 70, image: milk },
  { id: "a2", title: "A2 Cow Milk", size: "1 L", image: milk, soon: true },
  {
    id: "buffalo",
    title: "Buffalo Milk",
    size: "1 L",
    image: milk,
    soon: true,
  },
  {
    id: "ghee",
    title: "Pure Cow Ghee",
    size: "500 ml",
    image: ghee,
    soon: true,
  },
  { id: "curd", title: "Fresh Curd", size: "400 g", image: curd, soon: true },
];
export const item = (id) => products.find((p) => p.id === id);
export const line = (id, qty = 1) => ({ id, qty, price: item(id).price });
