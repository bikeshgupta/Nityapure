import milk from "./milk.webp";
export const products = [
  {
    id: "cow",
    title: "Fresh Cow Milk",
    category: "Farm fresh",
    photo: milk,
    description:
      "Whole cow milk, gently pasteurised and delivered in a returnable glass bottle.",
    variants: [
      { id: "half", label: "500 ml", price: 45 },
      { id: "full", label: "1 L", price: 85 },
    ],
    features: ["No preservatives", "Farm to doorstep", "Reusable glass"],
  },
];
