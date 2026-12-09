export const SPN_COMPANY = {
  brandName: "SPN Solar Energy",
  legalName: "SPN Services Private Limited",
  website: "https://spnsolarenergy.com",
  phones: ["+91 87773 76112", "+91 91432 53680"],
  region: "Ep Block, EP-Y1, EP Block, Sector V, Bidhannagar, Kolkata, West Bengal 700091",
  email: "Sukumar.maxlife@gmail.com",
  tagline: "Clean, Reliable & Subsidy-Ready Rooftop Solar Solutions",
} as const;

export const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Solutions", href: "/solutions" },
  { label: "PM Surya Ghar", href: "/subsidy" },
  { label: "Process", href: "/process" },
  { label: "Projects", href: "/projects" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
] as const;

export const SOLAR_IMAGES = {
  residential: "/images/solar/residential-rooftop.jpg",
  commercial: "/images/solar/commercial-plant.jpg",
  hybrid: "/images/solar/hybrid-battery.jpg",
  engineer: "/images/solar/engineer-survey.jpg",
  closeup: "/images/solar/solar-closeup.jpg",
  grid: "/images/solar/grid-commissioning.jpg",
} as const;

export interface SolutionItem {
  id: string;
  title: string;
  badge: string;
  summary: string;
  idealFor: string;
  capacityRange: string;
  image: string;
  highlights: string[];
}

export const SOLAR_SOLUTIONS: SolutionItem[] = [
  {
    id: "residential",
    title: "Residential Rooftop Solar",
    badge: "PM Surya Ghar Eligible",
    summary:
      "Custom high-efficiency rooftop plants engineered to cut household electricity bills by up to 80–90% while qualifying for Central Financial Assistance.",
    idealFor: "Independent homes, duplexes & housing societies",
    capacityRange: "1 kW – 10 kW",
    image: SOLAR_IMAGES.residential,
    highlights: [
      "DCR-compliant Mono-PERC / TOPCon modules",
      "Direct subsidy up to ₹78,000 under PM Surya Ghar",
      "WBSEDCL & CESC net-metering documentation handled",
    ],
  },
  {
    id: "commercial",
    title: "Commercial & Industrial Solar",
    badge: "High ROI & Tax Depreciation",
    summary:
      "Scalable solar power plants designed for offices, factories, schools, hospitals, and warehouses to slash daytime peak tariff costs.",
    idealFor: "Offices, schools, cold storages & MSMEs",
    capacityRange: "15 kW – 500+ kW",
    image: SOLAR_IMAGES.commercial,
    highlights: [
      "Payback period typically within 3 to 4 years",
      "40% Accelerated Depreciation tax benefits",
      "Remote performance monitoring & scheduled O&M",
    ],
  },
  {
    id: "ongrid",
    title: "On-Grid Solar Systems",
    badge: "Most Popular",
    summary:
      "Grid-tied systems that synchronize with your utility supply and export surplus daytime solar generation back to the grid via net metering.",
    idealFor: "Urban & semi-urban properties with reliable grid power",
    capacityRange: "1 kW – 100+ kW",
    image: SOLAR_IMAGES.closeup,
    highlights: [
      "Zero battery replacement expense",
      "Automatic export credit on monthly electricity bills",
      "Highest efficiency and lowest upfront cost",
    ],
  },
  {
    id: "offgrid",
    title: "Off-Grid Solar Systems",
    badge: "24×7 Backup Power",
    summary:
      "Independent solar setups paired with deep-cycle or lithium battery banks for locations experiencing frequent power outages or weak grid access.",
    idealFor: "Farmhouses, remote clinics & outage-prone zones",
    capacityRange: "1 kW – 20 kW",
    image: SOLAR_IMAGES.hybrid,
    highlights: [
      "Uninterrupted backup day and night",
      "Deep-discharge tubular or LiFePO4 battery options",
      "Complete energy independence from grid fluctuations",
    ],
  },
  {
    id: "hybrid",
    title: "Hybrid Solar Systems",
    badge: "Best of Both Worlds",
    summary:
      "Intelligent dual-mode systems combining grid export savings with automatic battery backup during grid failures.",
    idealFor: "Homes & clinics needing both bill savings and backup",
    capacityRange: "3 kW – 30 kW",
    image: SOLAR_IMAGES.grid,
    highlights: [
      "Seamless millisecond switchover during power cuts",
      "Smart priority for self-consumption, battery & export",
      "App-based real-time solar & battery telemetry",
    ],
  },
];

export const SUBSIDY_SLABS = [
  {
    capacity: "1 kW System",
    subsidy: 30000,
    estimatedCost: 65000,
    monthlyGeneration: "120 Units",
    annualSavings: "₹10,800 / yr",
    image: SOLAR_IMAGES.residential,
  },
  {
    capacity: "2 kW System",
    subsidy: 60000,
    estimatedCost: 125000,
    monthlyGeneration: "240 Units",
    annualSavings: "₹21,600 / yr",
    image: SOLAR_IMAGES.closeup,
  },
  {
    capacity: "3 kW – 10 kW System",
    subsidy: 78000,
    estimatedCost: 185000,
    monthlyGeneration: "360+ Units",
    annualSavings: "₹32,400+ / yr",
    image: SOLAR_IMAGES.grid,
  },
] as const;

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Consultation",
    duration: "Day 1",
    image: SOLAR_IMAGES.engineer,
    description:
      "We review your monthly electricity bills, sanctioned load, roof availability, and budget to recommend the right solar capacity.",
  },
  {
    step: "02",
    title: "Site Survey",
    duration: "Days 2–3",
    image: SOLAR_IMAGES.residential,
    description:
      "Our engineers inspect roof dimensions, orientation, shading patterns, structural strength, and earthing/wiring pathways.",
  },
  {
    step: "03",
    title: "System Design & Proposal",
    duration: "Days 4–5",
    image: SOLAR_IMAGES.closeup,
    description:
      "You receive a 3D shadow-free plant layout, BOM with ALMM/DCR panel specs, transparent pricing, and expected ROI & subsidy breakdown.",
  },
  {
    step: "04",
    title: "Professional Installation",
    duration: "Days 6–10",
    image: SOLAR_IMAGES.commercial,
    description:
      "Hot-dip galvanized mounting structures, tier-1 solar panels, inverters, ACDB/DCDB surge protection, and lightning arresters installed to MNRE norms.",
  },
  {
    step: "05",
    title: "Commissioning & O&M Support",
    duration: "Net Metering & Beyond",
    image: SOLAR_IMAGES.grid,
    description:
      "Complete DISCOM inspection (WBSEDCL / CESC), bi-directional net meter installation, subsidy portal tracking, and long-term maintenance.",
  },
] as const;

export interface SolarProject {
  id: string;
  title: string;
  location: string;
  category: "Residential" | "Commercial" | "Hybrid";
  capacityKw: string;
  annualOutput: string;
  billReduction: string;
  image: string;
  highlights: string;
}

export const SOLAR_PROJECTS: SolarProject[] = [
  {
    id: "proj-kol-5kw",
    title: "5 kW Residential Rooftop Plant",
    location: "Salt Lake, Kolkata",
    category: "Residential",
    capacityKw: "5 kW On-Grid",
    annualOutput: "7,200 kWh / yr",
    billReduction: "88% Bill Saved",
    image: SOLAR_IMAGES.residential,
    highlights: "PM Surya Ghar ₹78,000 subsidy availed with CESC net metering.",
  },
  {
    id: "proj-dgp-25kw",
    title: "25 kW Commercial Manufacturing Unit",
    location: "Durgapur, West Bengal",
    category: "Commercial",
    capacityKw: "25 kW On-Grid",
    annualOutput: "36,500 kWh / yr",
    billReduction: "₹3.4L Annual Savings",
    image: SOLAR_IMAGES.commercial,
    highlights: "Elevated GI structure with string monitoring & 3.2-year ROI.",
  },
  {
    id: "proj-slg-8kw",
    title: "8 kW Hybrid Clinic Backup System",
    location: "Sevoke Road, Siliguri",
    category: "Hybrid",
    capacityKw: "8 kW Hybrid + LiFePO4",
    annualOutput: "11,400 kWh / yr",
    billReduction: "Zero Outage Downtime",
    image: SOLAR_IMAGES.hybrid,
    highlights: "Uninterrupted daytime + nighttime medical equipment power.",
  },
  {
    id: "proj-bwn-3kw",
    title: "3 kW Home Solar & Net Metering",
    location: "Bardhaman, West Bengal",
    category: "Residential",
    capacityKw: "3 kW On-Grid",
    annualOutput: "4,380 kWh / yr",
    billReduction: "85% Bill Saved",
    image: SOLAR_IMAGES.grid,
    highlights: "WBSEDCL net meter commissioned with DCR Mono-PERC panels.",
  },
  {
    id: "proj-hwh-40kw",
    title: "40 kW Cold Storage & Warehouse Array",
    location: "Howrah, West Bengal",
    category: "Commercial",
    capacityKw: "40 kW Three-Phase",
    annualOutput: "58,400 kWh / yr",
    billReduction: "₹5.6L Annual Savings",
    image: SOLAR_IMAGES.engineer,
    highlights: "High-efficiency bifacial modules with remote cloud telemetry.",
  },
  {
    id: "proj-asn-6kw",
    title: "6 kW Duplex Villa Hybrid System",
    location: "Asansol, West Bengal",
    category: "Hybrid",
    capacityKw: "6 kW Hybrid",
    annualOutput: "8,640 kWh / yr",
    billReduction: "90% Bill Saved",
    image: SOLAR_IMAGES.closeup,
    highlights: "Smart inverter + tubular backup with 25-year panel warranty.",
  },
];

export interface FaqItem {
  id: string;
  category: "Subsidy" | "Technical" | "Installation" | "Maintenance";
  question: string;
  answer: string;
  image: string;
}

export const SOLAR_FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Subsidy",
    question: "How much subsidy do I get under PM Surya Ghar: Muft Bijli Yojana?",
    image: SOLAR_IMAGES.residential,
    answer:
      "Under PM Surya Ghar, eligible residential grid-connected systems receive ₹30,000 for 1 kW, ₹60,000 for 2 kW, and a flat ₹78,000 subsidy for 3 kW up to 10 kW systems, credited directly to the beneficiary's bank account.",
  },
  {
    id: "faq-2",
    category: "Subsidy",
    question: "Does SPN Solar Energy handle WBSEDCL / CESC net metering and portal filing?",
    image: SOLAR_IMAGES.grid,
    answer:
      "Yes. SPN Services Private Limited manages end-to-end documentation on the PM Surya Ghar national portal, DCR/ALMM panel compliance certificates, feasibility approval, and bi-directional net meter installation with WBSEDCL or CESC.",
  },
  {
    id: "faq-3",
    category: "Technical",
    question: "What is the difference between On-Grid, Off-Grid, and Hybrid solar systems?",
    image: SOLAR_IMAGES.hybrid,
    answer:
      "On-Grid systems work with the utility grid via net metering and have no batteries (lowest cost, subsidy eligible). Off-Grid systems rely solely on batteries for power-cut areas. Hybrid systems combine grid export with battery backup for uninterrupted power.",
  },
  {
    id: "faq-4",
    category: "Installation",
    question: "How much roof area is required for a 3 kW or 5 kW rooftop solar plant?",
    image: SOLAR_IMAGES.engineer,
    answer:
      "A 3 kW high-efficiency Mono-PERC / TOPCon solar plant typically requires around 240–300 sq. ft. of shadow-free roof space, while a 5 kW plant needs roughly 400–480 sq. ft.",
  },
  {
    id: "faq-5",
    category: "Technical",
    question: "Do solar panels generate electricity on cloudy or monsoon days?",
    image: SOLAR_IMAGES.closeup,
    answer:
      "Yes. Solar panels continue generating power from diffused daylight during cloudy weather (typically 20%–45% of peak output), and net metering balances seasonal variations across the year.",
  },
  {
    id: "faq-6",
    category: "Maintenance",
    question: "What warranty and after-sales maintenance support do you provide?",
    image: SOLAR_IMAGES.commercial,
    answer:
      "Tier-1 solar modules come with a 25-year performance warranty, inverters carry 5–10 year manufacturer warranties, and SPN provides dedicated O&M cleaning, health checks, and remote monitoring support.",
  },
];
