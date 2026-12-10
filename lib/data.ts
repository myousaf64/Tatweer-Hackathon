// Mock seed data. All names are placeholders, not real businesses.

export type Category = "Dates" | "Camel milk" | "Honey" | "Vegetables" | "Fish";

export type Verification = "verified" | "pending" | "unverified";

export type Supplier = {
  id: string;
  name: string;
  type: "Farm" | "SME" | "Micro-business";
  location: string;
  reliability: number; // 0-1, share of past orders delivered in full
  verification: Verification;
};

export type Product = {
  id: string;
  supplierId: string;
  category: Category;
  name: string;
  unit: "kg" | "L";
  price: number; // AED per unit
  capacity: number; // units per week
  history: number[]; // weekly output, last 8 weeks, oldest first
};

export type Buyer = { id: string; name: string; sector: string };

export const CATEGORIES: Category[] = ["Dates", "Camel milk", "Honey", "Vegetables", "Fish"];

export const SUPPLIERS: Supplier[] = [
  { id: "s1", name: "Farm A - Liwa Oasis Dates", type: "Farm", location: "Liwa", reliability: 0.96, verification: "verified" },
  { id: "s2", name: "Farm B - Madinat Zayed Palms", type: "Farm", location: "Madinat Zayed", reliability: 0.91, verification: "verified" },
  { id: "s3", name: "Farm C - Ghayathi Family Farm", type: "Micro-business", location: "Ghayathi", reliability: 0.82, verification: "pending" },
  { id: "s4", name: "Dhafra Camel Dairy Co-op", type: "SME", location: "Madinat Zayed", reliability: 0.94, verification: "verified" },
  { id: "s5", name: "Desert Bloom Apiary", type: "Micro-business", location: "Liwa", reliability: 0.88, verification: "pending" },
  { id: "s6", name: "Ruwais Coast Fishers", type: "SME", location: "Ruwais", reliability: 0.85, verification: "verified" },
  { id: "s7", name: "Green Sands Greenhouse", type: "Farm", location: "Ghayathi", reliability: 0.79, verification: "unverified" },
  { id: "s8", name: "Farm D - Al Mirfa Date Grove", type: "Farm", location: "Al Mirfa", reliability: 0.8, verification: "pending" },
];

export const PRODUCTS: Product[] = [
  { id: "p1", supplierId: "s1", category: "Dates", name: "Khalas dates", unit: "kg", price: 28, capacity: 3, history: [3, 3, 2.5, 3, 3, 2.8, 3, 3] },
  { id: "p2", supplierId: "s2", category: "Dates", name: "Khalas dates", unit: "kg", price: 26, capacity: 6, history: [5, 5.5, 6, 6, 5.8, 6, 6.2, 6] },
  { id: "p3", supplierId: "s3", category: "Dates", name: "Khalas dates", unit: "kg", price: 24, capacity: 1, history: [1.2, 1, 0.8, 1, 1.1, 0.9, 1, 1] },
  { id: "p4", supplierId: "s4", category: "Camel milk", name: "Fresh camel milk", unit: "L", price: 22, capacity: 120, history: [100, 105, 110, 108, 115, 118, 120, 122] },
  { id: "p5", supplierId: "s5", category: "Honey", name: "Sidr honey", unit: "kg", price: 180, capacity: 8, history: [6, 7, 8, 9, 8, 7, 6, 5] },
  { id: "p6", supplierId: "s6", category: "Fish", name: "Hammour", unit: "kg", price: 65, capacity: 40, history: [35, 38, 42, 40, 36, 30, 28, 26] },
  { id: "p7", supplierId: "s7", category: "Vegetables", name: "Tomatoes", unit: "kg", price: 6, capacity: 200, history: [150, 160, 170, 180, 190, 195, 200, 205] },
  { id: "p8", supplierId: "s2", category: "Vegetables", name: "Cucumbers", unit: "kg", price: 5, capacity: 90, history: [80, 85, 90, 88, 92, 90, 91, 93] },
  { id: "p9", supplierId: "s7", category: "Vegetables", name: "Cucumbers", unit: "kg", price: 4.5, capacity: 60, history: [50, 55, 58, 60, 62, 61, 60, 63] },
  { id: "p10", supplierId: "s8", category: "Dates", name: "Khalas dates", unit: "kg", price: 30, capacity: 8, history: [7, 7.5, 8, 8, 7.8, 8, 8.1, 8] },
];

export const BUYERS: Buyer[] = [
  { id: "b1", name: "Buyer 1 - Hotel group (placeholder)", sector: "Hospitality" },
  { id: "b2", name: "Buyer 2 - Retail chain (placeholder)", sector: "Retail" },
  { id: "b3", name: "Buyer 3 - Catering firm (placeholder)", sector: "Industrial catering" },
];

export const supplierById = (id: string) => SUPPLIERS.find((s) => s.id === id)!;
