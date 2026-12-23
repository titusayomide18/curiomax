export type ExperienceCategory = "personality" | "relationships" | "identity" | "social" | "practical";
export type Experience = {
  slug: string;
  number: string;
  title: string;
  eyebrow: string;
  description: string;
  duration: string;
  price: number;
  currency: "NGN";
  category: ExperienceCategory;
  accent: "violet" | "rose" | "amber" | "blue" | "mint";
  status: "available" | "coming-soon";
};

export const experiences: Experience[] = [
  { slug: "the-unfiltered-you", number: "01", title: "The Unfiltered You", eyebrow: "PERSONALITY", description: "A closer look at your instincts, social energy, and the traits that make you unmistakably you.", duration: "2–3 min", price: 300, currency: "NGN", category: "personality", accent: "violet", status: "available" },
  { slug: "your-red-flag-report", number: "02", title: "Your Red Flag Report", eyebrow: "SELF-AWARENESS", description: "Explore your relationship habits, your green flags, and the patterns worth paying attention to.", duration: "2 min", price: 300, currency: "NGN", category: "relationships", accent: "rose", status: "coming-soon" },
  { slug: "main-character-profile", number: "03", title: "Your Main Character Profile", eyebrow: "JUST FOR FUN", description: "Find your story archetype, your signature energy, and the role you'd play in your own movie.", duration: "2 min", price: 200, currency: "NGN", category: "personality", accent: "amber", status: "coming-soon" },
  { slug: "decode-that-text", number: "04", title: "Decode That Text", eyebrow: "COMMUNICATION", description: "Explore the possible tone behind a confusing message and find a reply that sounds like you.", duration: "1–2 min", price: 200, currency: "NGN", category: "relationships", accent: "rose", status: "coming-soon" },
  { slug: "your-lookbook-identity", number: "05", title: "Your Lookbook Identity", eyebrow: "PERSONAL STYLE", description: "Turn your tastes and preferences into an aesthetic direction you can actually use.", duration: "3 min", price: 500, currency: "NGN", category: "identity", accent: "mint", status: "coming-soon" },
  { slug: "profile-check", number: "06", title: "Profile Check", eyebrow: "SOCIAL PRESENCE", description: "See what your bio communicates at a glance and get sharper ways to introduce yourself.", duration: "2 min", price: 500, currency: "NGN", category: "social", accent: "blue", status: "coming-soon" }
];

export const formatPrice = (amount: number, currency: Experience["currency"]) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
