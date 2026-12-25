// Velu — single place for the copy and settings you are most likely to change.
// The home page is about Velu. A class is one of the things Velu does, and its
// detail lives on its own page.

export const SITE = {
  name: "Velu",
  tagline: "Skills that move you forward.",
  // What the browser tab, Google and link previews show.
  title: "Velu · Marketing and branding agency",
  description:
    "Velu is a marketing and branding agency for businesses and personal brands. We do the work for you, or teach you how.",
  // Where "Talk to us" goes: a https://wa.me/… or mailto:… link. Empty hides it.
  contactLink: process.env.NEXT_PUBLIC_CONTACT_LINK ?? "",
};

export const COURSE = {
  slug: "ai-advantage",
  title: "The AI Advantage",
  subtitle: "Learn how to get your name out there and actually sell what you do, with AI helping you along.",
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
    text: "The people who’d happily pay you don’t even know you exist yet.",
    scene: "search",
    accent: "var(--color-coral)",
  },
  {
    text: "You post when you remember to, and it sounds different every time.",
    scene: "posts",
    accent: "var(--color-violet)",
  },
  {
    text: "The week you stop following up, everything goes quiet.",
    scene: "chase",
    accent: "var(--color-amber)",
  },
  {
    text: "Money comes in, but by month end you can’t say where it went.",
    scene: "money",
    accent: "var(--color-lime)",
  },
] as const;

// What Velu works on, whether we do it for someone or teach it to them.
export const PILLARS = [
  {
    title: "Getting found",
    body: "Build up your personal brand or business, so people think of you first.",
    scene: "first",
    accent: "var(--color-coral)",
  },
  {
    title: "Making the sale",
    body: "We’ll work out what to offer, what to charge and what to post so people buy.",
    scene: "offer",
    accent: "var(--color-blue)",
  },
  {
    title: "Keeping the money",
    body: "Price it so you make a profit, then keep an eye on where it all goes.",
    scene: "split",
    accent: "var(--color-lime)",
  },
  {
    title: "The boring admin",
    body: "Replies and reminders that send themselves, so you’re not up doing them at night.",
    scene: "system",
    accent: "var(--color-violet)",
  },
] as const;

// What Velu does for clients. List only what you can actually deliver.
export const SERVICES = [
  {
    title: "Marketing plan",
    body: "We’ll work out who you’re talking to, what to tell them and why they should pick you.",
    accent: "var(--color-coral)",
  },
  {
    title: "Websites",
    body: "A website that looks as good as your work actually is.",
    accent: "var(--color-blue)",
  },
  {
    title: "Automation",
    body: "The replies and follow-ups you keep forgetting, set up to happen on their own.",
    accent: "var(--color-violet)",
  },
  {
    title: "Posts and writing",
    body: "Captions, posts and pages that sound like you actually wrote them.",
    accent: "var(--color-lime)",
  },
];

// What Velu teaches: the class open now, and the one being built from the
// inquiry answers.
export const CLASSES = [
  {
    kicker: "Live class",
    title: COURSE.title,
    body: "Learn to get your name out there and sell what you do, with AI helping you move faster.",
    note: `${COURSE_PRICE} · WhatsApp and Google Meet`,
    href: "/enroll",
    action: "See what you’ll learn",
  },
  {
    kicker: "In the works",
    title: "The 2027 masterclass",
    body: "Tell us what gave you the most trouble this year and we’ll build the class around it.",
    note: "Shaped by what you tell us",
    href: "/inquiry",
    action: "Tell us what’s hard",
  },
];

// ---------- the class page (/enroll) ----------

export const OUTCOMES = [
  {
    title: "One clear line about you.",
    body: "So people get who you help, and why they should call you, the moment they hear it.",
    scene: "position",
    accent: "var(--color-lime)",
  },
  {
    title: "A brand people remember.",
    body: "A voice and a look for your business, or your own name, that stay the same everywhere.",
    scene: "brand",
    accent: "var(--color-ink)",
  },
  {
    title: "Something to sell.",
    body: "A package, a sales page and a few emails, priced so you actually make money.",
    scene: "offer",
    accent: "var(--color-coral)",
  },
  {
    title: "A month of posts, done.",
    body: "Plus one short video ad, made much faster with AI.",
    scene: "content",
    accent: "var(--color-blue)",
  },
  {
    title: "Less work by hand.",
    body: "You’ll get at least one boring task running by itself, so things move while you’re with clients.",
    scene: "system",
    accent: "var(--color-violet)",
  },
] as const;

export const MODULES = [
  {
    title: "Your personal brand",
    body: "Decide what you want to be known for, sort out your profile and post so people remember your name.",
  },
  {
    title: "Branding your business",
    body: "Get clear on what you sell and who it’s for, then look and sound like it everywhere.",
  },
  {
    title: "Content, sales and marketing",
    body: "Understand your customers, write offers they want to say yes to, and post faster without losing your voice.",
  },
  {
    title: "Video and ads",
    body: "Make videos and ads that look professional, even if you’ve never edited anything in your life.",
  },
  {
    title: "Automating the boring stuff",
    body: "Connect your tools so the repetitive work does itself and you get your time back.",
  },
  {
    title: "Earning from what you know",
    body: "Package it, price it so you make a profit, and find more ways to get paid for it.",
  },
  {
    title: "Bonus: ready-made prompts",
    body: "Prompts we’ve tested for content, marketing, ads and client work, so you can start on day one.",
  },
];

export const AUDIENCES = [
  {
    title: "Just starting out?",
    body: "Perfect. You’ll leave knowing what to say about your work, and you’ll be making real marketing from the very first class.",
    accent: "var(--color-lime)",
  },
  {
    title: "Already selling?",
    body: "You’ll stop guessing. We’ll show you better ways to do it, better tools, and where else you can get help.",
    accent: "var(--color-ink)",
  },
];

export const EDGE = [
  {
    title: "Fresh ideas",
    body: "Ways to market and sell that don’t look like what everyone else is posting.",
    scene: "target",
  },
  {
    title: "The right tools",
    body: "We’ll show you what professionals actually use, and which ones are worth paying for.",
    scene: "tools",
  },
  {
    title: "People who can help",
    body: "Introductions to services that get your work in front of clients, including ours.",
    scene: "link",
  },
] as const;

// ---------- the about page ----------

export const BELIEFS = [
  {
    title: "Tools won’t save you",
    body: "Everybody has the same apps now. Knowing what to do with them is what makes the difference.",
    accent: "var(--color-blue)",
  },
  {
    title: "Your name is worth money",
    body: "People buy from people they know, and your name follows you wherever you work.",
    accent: "var(--color-violet)",
  },
  {
    title: "A class should pay you back",
    body: "If you learn something and you’re not earning more or keeping more, what was it for?",
    accent: "var(--color-coral)",
  },
];

export const FOUNDERS = [
  {
    name: "David Ejere",
    role: "Co-founder · Software engineer & public speaker",
    photo: "/david-ejere.jpg",
    bio: "David builds websites and automated systems for clients, and uses AI every day for that work and for published writing.",
  },
  {
    name: "Amaka Asadu",
    role: "Co-founder · Marketing strategist",
    photo: "", // put the file in public/ and name it here, e.g. "/amaka-asadu.jpg"
    // The two "Enugu" names here are events, not a statement of where Velu works.
    bio: "Amaka does positioning, branding and market strategy, and has worked alongside the Creative Corner Summit, TEDxEnugu and Enugu Tech Fest (ETF).",
  },
];

// ---------- questions, on the home page ----------

export const FAQS = [
  {
    title: "So what does Velu actually do?",
    body: "We help you get noticed and get paid for what you do. Sometimes we do the work for you, sometimes we teach you, and sometimes it’s a bit of both.",
  },
  {
    title: "Is this for me?",
    body: "If you’re good at something and want to earn more from it, yes. That could be a business, freelancing, creating content or building your personal brand. Beginners are very welcome.",
  },
  {
    title: "What’s the 2027 masterclass?",
    body: "A class we’re planning around what people tell us they struggled with. Fill the form, and what you tick helps decide what we teach.",
  },
  {
    title: "Will The AI Advantage teach me to manage money?",
    body: "Only the pricing side, so you charge enough to make a profit. If you want help with cash flow, budgeting and saving too, tick them on the form. We’re planning the 2027 masterclass from those answers.",
  },
  {
    title: "How much is The AI Advantage?",
    body: `It’s ${COURSE_PRICE}. That covers the live classes on WhatsApp and Google Meet, our prompt library and access to services that can help you.`,
  },
  {
    title: "Do I need to be good with tech?",
    body: "Not at all. Even the automation uses tools you can set up without writing any code.",
  },
  {
    title: "Who’s behind Velu?",
    body: "Amaka Asadu, a marketing strategist, and David Ejere, a software engineer and public speaker. We only teach things we actually use on client work.",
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
