// Velu — single place for the copy and settings you are most likely to change.
// The home page is about Velu. A class is one of the things Velu does, and its
// detail lives on its own page.

export const SITE = {
  name: "Velu",
  tagline: "Skills that move you forward.",
  // Where "Talk to us" goes: a https://wa.me/… or mailto:… link. Empty hides it.
  contactLink: process.env.NEXT_PUBLIC_CONTACT_LINK ?? "",
};

export const COURSE = {
  slug: "ai-advantage",
  title: "The AI Advantage",
  subtitle: "Build your name, market your work and sell it for what it is worth.",
  // Stored in kobo-free naira.
  priceNgn: Number(process.env.NEXT_PUBLIC_COURSE_PRICE_NGN ?? 30000),
  // Paystack / Flutterwave / bank payment page. Empty = show WhatsApp instead.
  paymentLink: process.env.NEXT_PUBLIC_PAYMENT_LINK ?? "",
  // WhatsApp community / enquiries link.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_INVITE ?? "",
};

export const COURSE_PRICE = `₦${COURSE.priceNgn.toLocaleString("en-NG")}`;

// The smiling faces on the home and about pages: what it looks like when the
// skills start paying. They set a mood and are not testimonials, so no names,
// quotes or figures go with them.
export const FACES = {
  bandana: "/faces/bandana.jpg",
  earring: "/faces/earring.jpg",
  headwrap: "/faces/headwrap.jpg",
  locs: "/faces/locs.jpg",
  redBraids: "/faces/red-braids.jpg",
  shortHair: "/faces/short-hair.jpg",
  strawHat: "/faces/straw-hat.jpg",
  yellow: "/faces/yellow.jpg",
} as const;

// "scene" picks the illustration drawn with each problem, pillar, outcome or edge.
export const PROBLEMS = [
  {
    text: "The people who need you have never heard of you.",
    scene: "search",
    accent: "var(--color-coral)",
  },
  {
    text: "You sound different every time you post, so nobody remembers you.",
    scene: "posts",
    accent: "var(--color-violet)",
  },
  {
    text: "When you stop chasing, the sales stop.",
    scene: "chase",
    accent: "var(--color-amber)",
  },
  {
    text: "Money comes in. Very little stays.",
    scene: "money",
    accent: "var(--color-lime)",
  },
] as const;

// What Velu works on, whether we do it for someone or teach it to them.
export const PILLARS = [
  {
    title: "Your brand",
    body: "Personal or business, be the name people think of first.",
    scene: "first",
    accent: "var(--color-coral)",
  },
  {
    title: "Your sales",
    body: "An offer people say yes to, and posts that bring them to it.",
    scene: "offer",
    accent: "var(--color-blue)",
  },
  {
    title: "Your money",
    body: "Price for profit, see where it goes and keep more of it.",
    scene: "split",
    accent: "var(--color-lime)",
  },
  {
    title: "Your systems",
    body: "Follow-ups that send themselves. AI does the heavy lifting.",
    scene: "system",
    accent: "var(--color-violet)",
  },
] as const;

// What Velu does for clients. List only what you can actually deliver.
export const SERVICES = [
  {
    title: "Brand and marketing strategy",
    body: "What to say, who to say it to, and why they should pick you.",
    accent: "var(--color-coral)",
  },
  {
    title: "Websites",
    body: "A site that makes you look as good as you are.",
    accent: "var(--color-blue)",
  },
  {
    title: "Automation",
    body: "Replies, follow-ups and admin that run on their own.",
    accent: "var(--color-violet)",
  },
  {
    title: "Writing and content",
    body: "Words that sound like you and sell.",
    accent: "var(--color-lime)",
  },
];

// What Velu teaches: the class open now, and the one being built from the
// inquiry answers.
export const CLASSES = [
  {
    kicker: "Live class",
    title: COURSE.title,
    body: "Build your name and sell your work, with AI on your side.",
    note: `${COURSE_PRICE} · WhatsApp and Google Meet`,
    href: "/enroll",
    action: "See the class",
  },
  {
    kicker: "Being built now",
    title: "The 2027 masterclass",
    body: "Built around what held you back, so it solves your problem, not a textbook one.",
    note: "Shaped by your answers",
    href: "/inquiry",
    action: "Help shape it",
  },
];

// ---------- the class page (/enroll) ----------

export const OUTCOMES = [
  {
    title: "A clear position.",
    body: "One sentence that tells people who you help, what you do, and why they should call you.",
    scene: "position",
    accent: "var(--color-lime)",
  },
  {
    title: "A brand people recognise.",
    body: "A voice, look and message for your business or your own name, used the same way on every platform.",
    scene: "brand",
    accent: "var(--color-ink)",
  },
  {
    title: "An offer that sells.",
    body: "A sales page, an email sequence and a package priced to leave you a profit.",
    scene: "offer",
    accent: "var(--color-coral)",
  },
  {
    title: "Content that works.",
    body: "A month of posts and one short video ad, made faster and sharper with AI.",
    scene: "content",
    accent: "var(--color-blue)",
  },
  {
    title: "A system that runs.",
    body: "At least one repetitive task automated, so your business keeps moving while you are busy with clients.",
    scene: "system",
    accent: "var(--color-violet)",
  },
] as const;

export const MODULES = [
  {
    title: "Your personal brand",
    body: "Decide what you want to be known for, set up your profile, and post so the right people remember your name.",
  },
  {
    title: "Branding for your business",
    body: "Position your business clearly, define your message, and build a look and tone that stays consistent everywhere.",
  },
  {
    title: "Content, sales and marketing",
    body: "Understand your customers, write offers they can't ignore, and produce content faster with AI, without losing your voice.",
  },
  {
    title: "Video and ads",
    body: "Make professional-looking videos and ads with AI, from script to finished cut, without advanced editing skills.",
  },
  {
    title: "Automation and workflows",
    body: "Cut the repetitive work, connect your tools and run your operations with systems instead of hours.",
  },
  {
    title: "Turn your skills into income",
    body: "Package what you know, price it for profit and open new income streams.",
  },
  {
    title: "Bonus: ready-to-use prompts",
    body: "Tested prompts for content, marketing, ads and client work, so you start producing on day one.",
  },
];

export const AUDIENCES = [
  {
    title: "If you are just starting out",
    body: "You will leave with a working foundation. You will know what to say about yourself and your work, and produce real marketing from the first session, not after months of trial and error.",
    accent: "var(--color-lime)",
  },
  {
    title: "If you already sell something",
    body: "You will move past guesswork. You will learn sharper methods, work with better tools than the ones you have been using alone, and see which services can take your work further.",
    accent: "var(--color-ink)",
  },
];

export const EDGE = [
  {
    title: "Sharper methods",
    body: "Practical techniques for producing marketing, branding and sales work that stands out, not the same posts everyone else puts up.",
    scene: "target",
  },
  {
    title: "Better tools",
    body: "Exposure to the tools and platforms working professionals use, with guidance on which are worth your time and money.",
    scene: "tools",
  },
  {
    title: "Access to services",
    body: "Introductions and referrals to services that help your work reach clients and grow, including our own.",
    scene: "link",
  },
] as const;

// ---------- the about page ----------

export const BELIEFS = [
  {
    title: "Tools are not enough",
    body: "Access to the best tools is not enough. You need the skill to use them.",
    accent: "var(--color-blue)",
  },
  {
    title: "Your name is an asset",
    body: "People buy from people they know. A personal brand goes with you wherever you work.",
    accent: "var(--color-violet)",
  },
  {
    title: "Learning should pay",
    body: "Learning should lead to income, and you should know how to look after it.",
    accent: "var(--color-coral)",
  },
];

export const FOUNDERS = [
  {
    name: "David Ejere",
    role: "Co-founder · Software engineer & public speaker",
    photo: "/david-ejere.jpg",
    bio: "Builds websites and automated systems for clients, and uses AI daily for client work and published writing.",
  },
  {
    name: "Amaka Asadu",
    role: "Co-founder · Marketing strategist",
    photo: "", // put the file in public/ and name it here, e.g. "/amaka-asadu.jpg"
    // The two "Enugu" names here are events, not a statement of where Velu works.
    bio: "Positioning, branding and market strategy. Experience working alongside the Creative Corner Summit, TEDxEnugu and Enugu Tech Fest (ETF).",
  },
];

// ---------- questions, on the home page ----------

export const FAQS = [
  {
    title: "What does Velu actually do?",
    body: "We get people and businesses known, chosen and paid. We build it for you, or teach you in live classes.",
  },
  {
    title: "Who is it for?",
    body: "Anyone good at something who wants to earn more from it: business owners, freelancers, creators and anyone building a personal brand. Beginners welcome.",
  },
  {
    title: "What is the 2027 masterclass?",
    body: "A class we’re building from what people tell us held them back. Add yours on the form and it shapes what we teach.",
  },
  {
    title: "Is money management in The AI Advantage?",
    body: "The class covers pricing your work. Want cash flow, budgeting and saving too? Tick them on the form: the 2027 masterclass is built from those answers.",
  },
  {
    title: "How much is The AI Advantage?",
    body: `${COURSE_PRICE}. That’s the live sessions on WhatsApp and Google Meet, the prompt library and access to services.`,
  },
  {
    title: "Do I need to be technical?",
    body: "No. Even the automation uses tools you can set up without code.",
  },
  {
    title: "Who is behind Velu?",
    body: "Amaka Asadu, a marketing strategist, and David Ejere, a software engineer and public speaker. We teach what we use on client work.",
  },
];

// ---------- the inquiry form ----------

// What people tick to say what they want help with.
export const INQUIRY_GROUPS = [
  {
    title: "Personal branding",
    topics: [
      "Building a personal brand",
      "Getting known online",
      "Speaking and showing up on camera",
    ],
  },
  {
    title: "Money and finance",
    topics: [
      "Profit, cash flow and record keeping",
      "Budgeting and saving",
      "Investing basics",
    ],
  },
  {
    title: "Branding & marketing",
    topics: [
      "Brand identity and positioning",
      "Content creation",
      "Sales copy and irresistible offers",
      "Social media marketing",
      "Ad creation",
    ],
  },
  {
    title: "Turning skills into income",
    topics: [
      "Monetising your skills",
      "Building digital products",
      "Freelancing and client work",
      "Packaging and pricing what you know",
    ],
  },
  {
    title: "AI video",
    topics: [
      "AI video creation",
      "Professional-looking ads without editing skills",
      "Ready-to-use video prompts",
      "Editing with CapCut",
    ],
  },
  {
    title: "Automation & workflows",
    topics: [
      "Workflows and automation",
      "Simplifying repetitive business tasks",
      "Building websites",
      "Connecting tools to run operations",
    ],
  },
  {
    title: "Creative AI",
    topics: [
      "AI models and influencers",
      "AI voice cloning",
      "AI movies, cartoons and podcasts",
    ],
  },
  {
    title: "Prompting",
    topics: [
      "Mastering AI prompting",
      "Ready-to-use prompt libraries",
    ],
  },
];

// Topics that have been renamed. Answers saved under an old name are read as the
// new one, so a draft keeps its ticks and the admin counts them together.
export const RENAMED_TOPICS = new Map<string, string>([
  ["AI content creation", "Content creation"],
  ["Social media marketing with AI", "Social media marketing"],
  ["Ad creation with AI", "Ad creation"],
  ["Monetising AI skills", "Monetising your skills"],
  ["Building AI digital products", "Building digital products"],
  ["Freelancing and client work with AI", "Freelancing and client work"],
  ["Editing with CapCut and AI tools", "Editing with CapCut"],
  ["AI workflows and automation", "Workflows and automation"],
  ["Building websites with AI", "Building websites"],
]);
