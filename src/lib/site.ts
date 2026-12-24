// Velu — single place for the copy and settings you are most likely to change.

export const SITE = {
  name: "Velu",
  tagline: "Skills that move you forward.",
  // Where "Talk to us" goes: a https://wa.me/… or mailto:… link. Empty hides it.
  contactLink: process.env.NEXT_PUBLIC_CONTACT_LINK ?? "",
};

export const COURSE = {
  slug: "ai-advantage",
  title: "The AI Advantage",
  subtitle: "How to use AI to create, market, sell and build smarter.",
  // Stored in kobo-free naira.
  priceNgn: Number(process.env.NEXT_PUBLIC_COURSE_PRICE_NGN ?? 30000),
  // Paystack / Flutterwave / bank payment page. Empty = show WhatsApp instead.
  paymentLink: process.env.NEXT_PUBLIC_PAYMENT_LINK ?? "",
  // WhatsApp community / enquiries link.
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_INVITE ?? "",
};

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

// "scene" picks the illustration drawn with each problem, outcome or edge.
export const PROBLEMS = [
  {
    text: "The people who need you don't know you exist.",
    scene: "search",
    accent: "var(--color-coral)",
  },
  {
    text: "Your message changes every time you post, so nobody remembers it.",
    scene: "posts",
    accent: "var(--color-violet)",
  },
  {
    text: "Every sale depends on you chasing it personally.",
    scene: "chase",
    accent: "var(--color-amber)",
  },
  {
    text: "You hear about AI every day, but you have not turned it into anything that makes money.",
    scene: "noise",
    accent: "var(--color-lime)",
  },
] as const;

export const OUTCOMES = [
  {
    title: "A clear position.",
    body: "One sentence that tells people who you help, what you do, and why they should call you.",
    scene: "position",
    accent: "var(--color-lime)",
  },
  {
    title: "A brand people recognise.",
    body: "A defined voice, look and message you use consistently on every platform.",
    scene: "brand",
    accent: "var(--color-ink)",
  },
  {
    title: "An offer that sells.",
    body: "A sales page, an email sequence and a priced package a client can say yes to.",
    scene: "offer",
    accent: "var(--color-coral)",
  },
  {
    title: "Content that works.",
    body: "A month of posts and one short AI video ad, made faster and sharper with AI.",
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

export const SKILLS = [
  {
    title: "Marketing",
    body: "Find the offer people cannot ignore. Write sales copy, emails and content that move a reader toward a decision.",
    accent: "var(--color-blue)",
  },
  {
    title: "Branding",
    body: "Define your position, your message and your tone, so the work you do is remembered and the trust you build compounds.",
    accent: "var(--color-coral)",
  },
  {
    title: "AI",
    body: "The leverage across both. Use AI to produce faster, stay consistent and test more ideas without hiring a team.",
    accent: "var(--color-violet)",
  },
];

export const AUDIENCES = [
  {
    title: "If you are new to AI",
    body: "You will leave with a working foundation. You will know which tools to use for what, and you will produce real marketing and brand work from the first session, not after months of trial and error.",
    accent: "var(--color-lime)",
  },
  {
    title: "If you already use AI",
    body: "You will move past generic prompts and tutorials. You will learn sharper methods, work with better tools than the ones you have been using alone, and see which services can take your work further.",
    accent: "var(--color-ink)",
  },
];

export const EDGE = [
  {
    title: "Sharper methods",
    body: "Practical techniques for producing marketing, branding and sales work that stands out, not the generic output most people get from a chatbot.",
    scene: "target",
  },
  {
    title: "Better tools",
    body: "Exposure to the tools and platforms working professionals use, with guidance on which are worth your time and money.",
    scene: "tools",
  },
  {
    title: "Access to services",
    body: "Introductions and referrals to services that help AI-powered work reach clients and scale, including our own.",
    scene: "link",
  },
] as const;

// What Velu does for clients. List only what you can actually deliver.
export const SERVICES = [
  {
    title: "Marketing and brand strategy",
    body: "Positioning, message and offer, so the right people know what you do and why they should call you.",
    accent: "var(--color-coral)",
  },
  {
    title: "Websites",
    body: "Websites designed and built to make your work look as good as it is.",
    accent: "var(--color-blue)",
  },
  {
    title: "AI automation",
    body: "Systems that take over repetitive tasks, so your business keeps moving while you are busy.",
    accent: "var(--color-violet)",
  },
  {
    title: "Writing and content",
    body: "Sales copy, thought pieces and content that sound like you and give people a reason to act.",
    accent: "var(--color-lime)",
  },
];

export const MODULES = [
  {
    title: "AI for content, sales and marketing",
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
    title: "AI workflows and automation",
    body: "Cut the repetitive work, connect your tools and run your operations with systems instead of hours.",
  },
  {
    title: "Turn your skills into income",
    body: "Package what you know, price it properly, and use AI to raise your value and open new income streams.",
  },
  {
    title: "Bonus: a library of ready-to-use prompts",
    body: "Tested prompts for content, marketing, ads and client work, so you start producing on day one.",
  },
];

// Shown on /about.
export const BELIEFS = [
  {
    title: "Tools are not enough",
    body: "Access to the best tools is not enough. You need the skill to use them.",
    accent: "var(--color-blue)",
  },
  {
    title: "AI is the opening",
    body: "AI is the biggest advantage available right now, and most people are not using it yet.",
    accent: "var(--color-violet)",
  },
  {
    title: "Learning should pay",
    body: "Learning should lead to income, not just certificates.",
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

export const FAQS = [
  {
    title: "Is this for beginners?",
    body: "Yes. And if you already use AI, this course is for you too. Beginners start with a solid foundation. Experienced users get sharper methods, better tools and access to services that help their work pay off.",
  },
  {
    title: "Do I need to be technical?",
    body: "No. The automation module uses tools you can set up without writing code.",
  },
  {
    title: "How are the classes held?",
    body: "Live and online, on WhatsApp and Google Meet, so you can join from wherever you are.",
  },
  {
    title: "How much is it, and what is included?",
    body: `₦${COURSE.priceNgn.toLocaleString("en-NG")}. That covers the live sessions, sharper methods and tools, access to services and the full prompt library.`,
  },
  {
    title: "How do I reserve a seat?",
    body: "Tap “Reserve your seat” and leave your name, email and WhatsApp number. Payment then confirms your place.",
  },
  {
    title: "Who teaches it?",
    body: "Amaka Asadu, a marketing strategist, and David Ejere, a software engineer and public speaker. What we teach is what we use on client work.",
  },
  {
    title: "Can Velu do the work for me instead?",
    body: "Yes. Velu is an agency too. The services section above shows what we take on.",
  },
  {
    title: "What if the skill I need is not covered?",
    body: "Tell us using the button just below. We are deciding what Velu teaches next, and your answer shapes it.",
  },
];

// Topics for the AI inquiry: what people want Velu to teach next.
export const INQUIRY_GROUPS = [
  {
    title: "Branding & marketing",
    topics: [
      "Brand identity and positioning",
      "AI content creation",
      "Sales copy and irresistible offers",
      "Social media marketing with AI",
      "Ad creation with AI",
    ],
  },
  {
    title: "AI video",
    topics: [
      "AI video creation",
      "Professional-looking ads without editing skills",
      "Ready-to-use video prompts",
      "Editing with CapCut and AI tools",
    ],
  },
  {
    title: "Automation & workflows",
    topics: [
      "AI workflows and automation",
      "Simplifying repetitive business tasks",
      "Building websites with AI",
      "Connecting tools to run operations",
    ],
  },
  {
    title: "Turning skills into income",
    topics: [
      "Monetising AI skills",
      "Building AI digital products",
      "Freelancing and client work with AI",
      "Packaging and pricing what you know",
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
