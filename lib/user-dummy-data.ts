export type ProductCategory =
  | "All"
  | "Solar Panel"
  | "Inverter"
  | "Battery"
  | "Accessories";

export interface SolarProduct {
  id: string;
  name: string;
  specs: string;
  category: Exclude<ProductCategory, "All">;
  price: number;
  originalPrice: number;
  discountPercent: number;
  artwork: "panel" | "inverter" | "battery" | "mount" | "cable" | "connector";
}

export interface SolarPanelItem {
  id: string;
  name: string;
  panelId: string;
  status: "Active" | "Scheduled";
  warranty: string;
  amc: string;
  dailyOutput: string;
}

export interface UserOrder {
  id: string;
  date: string;
  itemsSummary: string;
  total: number;
  status: "Delivered" | "In Transit" | "Confirmed";
}

export interface WalletTransaction {
  id: string;
  title: string;
  date: string;
  amount: number;
  type: "credit" | "debit";
}

export const DEMO_USER_PROFILE = {
  name: "Sayril Amed",
  email: "sayril@cripcccode.tech",
  phone: "+91 98300 45120",
  password: "User@1234",
  initials: "SA",
  initialWalletBalance: 12450,
} as const;

export const SOLAR_PRODUCTS: SolarProduct[] = [
  {
    id: "prod-mono-540",
    name: "Mono Solar Panel",
    specs: "540W | High Efficiency",
    category: "Solar Panel",
    price: 16500,
    originalPrice: 18000,
    discountPercent: 8,
    artwork: "panel",
  },
  {
    id: "prod-inv-5kw",
    name: "Solar Inverter",
    specs: "5 kW | On-Grid",
    category: "Inverter",
    price: 52000,
    originalPrice: 56000,
    discountPercent: 7,
    artwork: "inverter",
  },
  {
    id: "prod-bat-200ah",
    name: "Solar Battery",
    specs: "200Ah | Deep Cycle",
    category: "Battery",
    price: 28000,
    originalPrice: 30000,
    discountPercent: 7,
    artwork: "battery",
  },
  {
    id: "prod-mount-gi",
    name: "Panel Mounting Structure",
    specs: "GI | Heavy Duty",
    category: "Accessories",
    price: 4500,
    originalPrice: 5000,
    discountPercent: 10,
    artwork: "mount",
  },
  {
    id: "prod-cable-50m",
    name: "DC Solar Cable",
    specs: "4 sq.mm | 50m Coil",
    category: "Accessories",
    price: 3200,
    originalPrice: 3600,
    discountPercent: 11,
    artwork: "cable",
  },
  {
    id: "prod-mc4-pair",
    name: "MC4 Solar Connectors",
    specs: "IP68 | Pair Pack",
    category: "Accessories",
    price: 650,
    originalPrice: 800,
    discountPercent: 19,
    artwork: "connector",
  },
];

export const USER_PANELS: SolarPanelItem[] = [
  {
    id: "pan-1",
    name: "Home Solar System – 5 kW",
    panelId: "SOL-784512",
    status: "Active",
    warranty: "7 Years Left",
    amc: "Active till 12 Jun, 2033",
    dailyOutput: "21.4 kWh / day",
  },
  {
    id: "pan-2",
    name: "Rooftop Extension – 2 kW",
    panelId: "SOL-902318",
    status: "Active",
    warranty: "9 Years Left",
    amc: "Active till 18 Mar, 2035",
    dailyOutput: "8.6 kWh / day",
  },
];

export const INITIAL_USER_ORDERS: UserOrder[] = [
  {
    id: "ORD-9041",
    date: "26 Nov, 2026",
    itemsSummary: "Mono Solar Panel (540W) × 2",
    total: 33000,
    status: "Delivered",
  },
  {
    id: "ORD-8972",
    date: "14 Nov, 2026",
    itemsSummary: "Panel Mounting Structure + MC4 Connectors",
    total: 5150,
    status: "In Transit",
  },
];

export const INITIAL_WALLET_TXNS: WalletTransaction[] = [
  {
    id: "txn-1",
    title: "Added via UPI",
    date: "28 Nov, 2026",
    amount: 5000,
    type: "credit",
  },
  {
    id: "txn-2",
    title: "MC4 Connectors & Cable",
    date: "22 Nov, 2026",
    amount: 3850,
    type: "debit",
  },
  {
    id: "txn-3",
    title: "Solar Cashback Reward",
    date: "15 Nov, 2026",
    amount: 1300,
    type: "credit",
  },
];
