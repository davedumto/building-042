// Velu — single place for the copy and settings you are most likely to change.

export const SITE = {
  name: "Velu",
  tagline: "Skills that move you forward.",
  location: "Enugu, Nigeria",
};

export const COURSE = {
  slug: "ai-advantage",
  title: "The AI Advantage",
  subtitle: "How to use AI to create, market, sell and build smarter.",
  // PLACEHOLDER — set the real price. Stored in kobo-free naira.
  priceNgn: Number(process.env.NEXT_PUBLIC_COURSE_PRICE_NGN ?? 30000),
  // Paystack / Flutterwave / bank payment page. Empty = show WhatsApp instead.
  paymentLink: process.env.NEXT_PUBLIC_PAYMENT_LINK ?? "",
  // WhatsApp community / enquiries link.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_INVITE ?? "",
};

export const MODULES = [
  {
    title: "AI for content, sales & marketing",
    body: "Understand your customers, write offers they can't ignore, and produce content faster without losing your voice.",
  },
  {
    title: "Branding that people remember",
    body: "Position yourself or your business clearly, define your message, and build a look and tone that stays consistent everywhere.",
  },
  {
    title: "AI video creation",
    body: "Make professional-looking videos and ads without advanced editing skills, from script to finished cut.",
  },
  {
    title: "AI for workflows & automation",
    body: "Cut the repetitive work, connect your tools and run your operations with systems instead of hours.",
  },
  {
    title: "Turn your skills into income",
    body: "Package what you know, price it properly, and use AI to raise your value and open new income streams.",
  },
  {
    title: "A library of ready-to-use prompts",
    body: "Bonus: tested prompts for content, marketing, ads and client work, so you start producing on day one.",
  },
];

export const FOUNDERS = [
  {
    name: "David Ejere",
    role: "Co-founder · Software engineer & public speaker",
    photo: "/david-ejere.jpg",
    bio: "A software engineer and public speaker who has had deep, sustained access to the best AI models and used them to earn real income: designing world-class websites, writing sharp thought pieces and automating work end to end. He believes the people who learn these tools early will win.",
  },
  {
    name: "Amaka Asadu",
    role: "Co-founder · Marketing strategist",
    photo: "",
    bio: "A marketing strategist well known across Enugu, with experience working alongside the Creative Corner Summit, TEDxEnugu and Enugu Tech Fest (ETF). She brings the market-facing side of Velu: positioning, branding and getting skills into the hands of people who can use them.",
  },
];
