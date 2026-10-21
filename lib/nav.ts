export interface NavItem { href: string; label: string; question: string }

export const LEARN: NavItem[] = [
  { href: "/emissions", label: "Emissions & the economy", question: "Where do Canada's greenhouse gases come from, and which provinces emit the most per person?" },
  { href: "/decoupling", label: "Decoupling", question: "Can the economy grow while emissions fall? The Kaya identity takes it apart." },
  { href: "/carbon-pricing", label: "Carbon pricing", question: "How does Canada price carbon after the consumer fuel charge ended?" },
  { href: "/electricity", label: "Electricity", question: "How clean is Canada's grid, and why does it depend so much on geography?" },
  { href: "/air", label: "Air pollution", question: "Which pollutants have fallen since 1990, and who emits more than their share?" },
  { href: "/climate", label: "Climate change", question: "How fast is Canada warming, and in which season most?" },
  { href: "/green-economy", label: "Green economy", question: "How big is Canada's clean-technology sector, and are richer provinces cleaner?" },
  { href: "/lab", label: "Stats lab", question: "Test the environmental Kuznets curve yourself with cross-country data." },
];

export const SOCIAL: NavItem[] = [
  { href: "/food-insecurity", label: "Food insecurity", question: "How many Canadians can’t reliably afford food, and who is most affected?" },
  { href: "/poverty", label: "Poverty", question: "Who lives below the official poverty line, and how much do transfers help?" },
  { href: "/inequality", label: "Inequality", question: "How unequal are incomes, and what do taxes and transfers change?" },
  { href: "/housing", label: "Housing affordability", question: "Who is in core housing need, and is the rental market easing?" },
  { href: "/homelessness", label: "Homelessness", question: "How many people use shelters, and why are counts so hard?" },
  { href: "/food-banks", label: "Food banks", question: "Why have food bank visits doubled since 2019?" },
  { href: "/social-lab", label: "Stats lab: provinces", question: "Test how poverty, housing and food insecurity move together across provinces." },
];

export const REFERENCE: NavItem[] = [
  { href: "/teaching", label: "Teaching guide: environment", question: "Course mapping, lesson plans and assessment ideas for environmental economics." },
  { href: "/teaching-social", label: "Teaching guide: social policy", question: "A second course on poverty, food security, housing and homelessness." },
  { href: "/data", label: "Data & sources", question: "Every dataset, its licence, and CSV downloads." },
];
