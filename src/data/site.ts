/**
 * Single source of truth for all portfolio content.
 *
 * Every value marked `// TODO(content)` is a PLACEHOLDER. Replace it with real
 * details; components read from here and need no further edits.
 */

export type ShowreelProvider = "youtube" | "vimeo" | "drive";

export interface ServiceCard {
  title: string;
  description: string;
  tags: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  summary: string;
}

export interface Tool {
  name: string;
  /** 1-3 letter mark shown on the card icon, like an app icon. */
  short: string;
  /** Icon tile background (the tool's dark brand colour). */
  color: string;
  /** Brand colour used for the letters, border and glow. */
  accent: string;
  /** Short category label, e.g. "Video editing". */
  category: string;
  /** One line on how you use it. */
  use: string;
}

export type ProjectCategory = "YouTube" | "Shorts" | "Ads" | "Motion";
export type ProjectAspect = "16:9" | "9:16";

/** One pin on the "Editing Workflow" path. Up to 7 steps are laid out. */
export interface WorkflowStep {
  title: string;
  text: string;
  /** Software used for this step (small chip). */
  tool: string;
  /** Short handwritten-style aside shown beside the pin. */
  note: string;
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  year: string;
  /** 9:16 for Shorts/Reels: the card thumbnail and the lightbox go portrait. */
  aspect: ProjectAspect;
  provider: ShowreelProvider;
  /** YouTube/Vimeo id. "" shows a "coming soon" panel in the lightbox. */
  videoId: string;
  /** Card thumbnail in /public (swap the placeholder SVGs for real stills). */
  thumb: string;
  /** Optional short muted loop (mp4/webm in /public) played on desktop hover. */
  preview?: string;
  /** What you did on it, e.g. "Edit, colour, sound". */
  role: string;
  tools: string[];
  /** The outcome clients hire for: views, retention, sales. */
  result: string;
  client?: string;
  quote?: { text: string; author: string };
  /** Raw-vs-final stills; adds a "Compare" action to the card. */
  compare?: { before: string; after: string };
}

export const site = {
  // --- Identity ---------------------------------------------------------
  brand: "Gaurav Vishwas", // wordmark shown in nav + loader
  firstName: "GAURAV", // landing headline, line 1
  lastName: "VISHWAS", // landing headline, line 2
  /** Rotating role words on the landing page (two alternating pairs). */
  roles: ["Director", "Video Editor"] as [string, string],
  rolesAlt: ["Storyteller", "Animator"] as [string, string],
  tagline: "Social media videos that stop the scroll.",
  loaderMarquee: ["A Creative Director", "A Visual Storyteller"],

  // --- SEO / meta -------------------------------------------------------
  seo: {
    title: "Gaurav Vishwas | Video Editor & Creative Director, Kota",
    description:
      "Gaurav Vishwas is a video editor and creative director in Kota, India. Reels, Shorts, YouTube and ad edits for creators and brands. Watch the showreel.",
    /** Production origin, no trailing slash. Everything SEO-related derives from this. */
    url: "https://gaurav-vishwas.vercel.app",
    ogImage: "/og-image.jpg", // 1200x630 image in /public
    ogImageAlt: "Gaurav Vishwas, video editor and creative director",
    /** Words people search for; used in schema `knowsAbout` and llms.txt. */
    topics: [
      "Video editing",
      "Reels editing",
      "YouTube Shorts editing",
      "YouTube video editing",
      "Social media video",
      "Ad creatives",
      "Motion graphics",
      "Color grading",
      "Sound design",
      "Creative direction",
    ],
  },

  // --- Identity for search engines / AI --------------------------------
  location: {
    city: "Kota",
    region: "Rajasthan",
    country: "India",
    countryCode: "IN",
  },
  /** Current employer, shown in schema (`worksFor`). */
  company: { name: "JeeVijay Technologies" },
  /** Visible FAQ; also emitted as FAQPage schema. Keep answers factual. */
  faq: [
    {
      q: "Who is Gaurav Vishwas?",
      a: "Gaurav Vishwas is a video editor and creative director based in Kota, Rajasthan, India. He is the Creative Director at JeeVijay Technologies and edits reels, YouTube Shorts, YouTube videos and ads for creators and brands.",
    },
    {
      q: "What video editing services does Gaurav Vishwas offer?",
      a: "Two things: EDIT (concept to final cut for reels, shorts, YouTube videos and ads, with subtitles and creative direction) and FINISH (motion graphics, colour grading, sound design and delivery in every aspect ratio).",
    },
    {
      q: "Which software does he use?",
      a: "Adobe Premiere Pro for cutting and sound mix, After Effects for motion graphics, Photoshop for thumbnails, Illustrator for vector graphics, and CapCut for fast social edits.",
    },
    {
      q: "Which video formats and platforms are covered?",
      a: "Instagram Reels, YouTube Shorts, YouTube videos and ads, exported in 9:16, 1:1 and 16:9 so each video fits its platform.",
    },
    {
      q: "How does the editing process work?",
      a: "Brief and concept, rough cut, rhythm in the cut, sound design, motion graphics, colour and finish, then export and delivery for every platform.",
    },
    {
      q: "Where is Gaurav Vishwas based and how can I hire him?",
      a: "He is based in Kota, Rajasthan, India. Email gauravvishwas224@gmail.com or call +91 95882 68981 with your project details.",
    },
  ] as { q: string; a: string }[],

  // --- About ------------------------------------------------------------
  /** Portrait shown above the About text. Image lives in /public. "" hides it. */
  profile: { src: "/profile.jpg", alt: "Portrait of Gaurav Vishwas, video editor and creative director" },
  about:
    "I'm a video editor and creative director from Kota, India. I plan, direct and edit reels, shorts and ads for creators and brands, handling the concept, cut, motion graphics and finishing in the Adobe suite.",

  // --- Showreel ---------------------------------------------------------
  showreel: {
    provider: "youtube" as ShowreelProvider,
    /** Video id or pasted share link (YouTube, Vimeo or Google Drive). Leave "" to show the "coming soon" state. */
    id: "DuMpCaoJuQY",
    title: "Showreel 2026", // TODO(content)
    /** Optional poster in /public (16:9). Falls back to the provider thumbnail. */
    poster: "",
  },

  // --- Editing workflow (drawn as a path in the Work section) -----------
  // Up to 7 steps. Rewrite these to match how you really work.
  workflow: [
    {
      title: "Brief & Concept",
      text: "Hook, platform and audience locked in before a single cut.",
      tool: "Notes & references",
      note: "Depends on the platform",
    },
    {
      title: "Rough Cut",
      text: "Trimming raw footage down to the strongest moments.",
      tool: "Premiere Pro / CapCut",
      note: "Sets the story fast",
    },
    {
      title: "Rhythm in the Cut",
      text: "J-cuts, L-cuts and beat-synced edits that keep people watching.",
      tool: "Premiere Pro",
      note: "Where retention is won",
    },
    {
      title: "Sound Design",
      text: "Music, effects and voice balanced to carry the mood.",
      tool: "Premiere Pro",
      note: "Sound is half the video",
    },
    {
      title: "Motion Graphics",
      text: "Animated captions, titles and transitions that add punch.",
      tool: "After Effects",
      note: "Makes ideas easy to follow and keeps visuals exciting",
    },
    {
      title: "Colour & Finish",
      text: "Grading and polish so every clip matches the brand look.",
      tool: "Premiere Pro / Photoshop",
      note: "Gives it a cinematic, professional look",
    },
    {
      title: "Export & Delivery",
      text: "Rendered for Reels, Shorts, YouTube and ads in every ratio.",
      tool: "Premiere Pro / Illustrator",
      note: "9:16, 1:1 and 16:9",
    },
  ] as WorkflowStep[],

  // --- Services (What I do) --------------------------------------------
  services: [
    {
      title: "EDIT",
      description:
        "Concept to final cut for social media: reels, shorts, YouTube and ads. Strong hooks, tight pacing and fast turnaround.",
      tags: [
        "Reels",
        "Shorts",
        "YouTube",
        "Ads",
        "Creative Direction",
        "Subtitles",
      ],
    },
    {
      title: "FINISH",
      description:
        "Motion graphics, colour and sound design, plus delivery in every aspect ratio so the video looks right on every platform.",
      tags: [
        "Motion Graphics",
        "Color Grading",
        "Sound Design",
        "Delivery",
        "Aspect Ratios",
      ],
    },
  ] as ServiceCard[],

  // --- Work ---------------------------------------------------------------
  // Keep 5-7 of your best pieces in ONE niche; clients hire for outcomes, so
  // lead with `result`. Categories become the filter chips automatically.
  projects: [
    {
      id: "p1",
      title: "Channel Launch Film", // TODO(content)
      category: "YouTube",
      year: "2026",
      aspect: "16:9",
      provider: "youtube", // "youtube" | "vimeo" | "drive"
      videoId: "v0S0RLZpMH8",
      thumb: "/work/thumb-1.svg",
      role: "Edit, colour, sound",
      tools: ["Premiere Pro", "DaVinci Resolve"],
      result: "1.2M views in the first month", // TODO(content)
      client: "Client Name",
      quote: {
        text: "Fast turnaround and the pacing was spot on.", // TODO(content)
        author: "Client Name, Role",
      },
    },
    {
      id: "p8",
      title: "Featured Edit", // TODO(content)
      category: "YouTube",
      year: "2026",
      aspect: "16:9",
      provider: "youtube",
      videoId: "0uS_B81mAOY",
      thumb: "/work/thumb-1.svg",
      role: "Edit, colour, sound",
      tools: ["Premiere Pro", "After Effects"],
      result: "Full edit, grade and sound mix", // TODO(content)
    },
    {
      id: "p3",
      title: "Brand Ad Spot", // TODO(content)
      category: "Ads",
      year: "2025",
      aspect: "16:9",
      provider: "youtube",
      videoId: "xJFoum7GwFM",
      thumb: "/work/thumb-3.svg",
      role: "Edit, grade, finish",
      tools: ["Premiere Pro", "DaVinci Resolve"],
      result: "3.4x return on ad spend", // TODO(content)
      compare: { before: "/work/before.svg", after: "/work/after.svg" },
    },
    {
      id: "p4",
      title: "Title Sequence", // TODO(content)
      category: "Motion",
      year: "2025",
      aspect: "16:9",
      provider: "youtube",
      videoId: "kYagVlxFhnQ",
      thumb: "/work/thumb-4.svg",
      role: "Motion design, edit",
      tools: ["After Effects", "Blender"],
      result: "Used across 40+ episodes", // TODO(content)
    },
    {
      id: "p5",
      title: "Behind the Scenes Reel", // TODO(content)
      category: "Shorts",
      year: "2025",
      aspect: "9:16",
      provider: "youtube",
      videoId: "wvLdlIGOmig",
      thumb: "/work/thumb-5.svg",
      role: "Edit, sound design",
      tools: ["Final Cut Pro"],
      result: "500K views across platforms", // TODO(content)
    },
    {
      id: "p6",
      title: "Documentary Cut", // TODO(content)
      category: "YouTube",
      year: "2024",
      aspect: "16:9",
      provider: "youtube",
      videoId: "kZN3C4fS6Ek",
      thumb: "/work/thumb-6.svg",
      role: "Story edit, colour",
      tools: ["Premiere Pro", "DaVinci Resolve", "Audition"],
      result: "Festival selection", // TODO(content)
      compare: { before: "/work/before.svg", after: "/work/after.svg" },
    },
    {
      id: "p7",
      title: "Short Form Reel", // TODO(content)
      category: "Shorts",
      year: "2026",
      aspect: "9:16",
      provider: "youtube",
      videoId: "Qf6J2PN_PNY",
      thumb: "/work/thumb-5.svg",
      role: "Edit, captions, sound",
      tools: ["CapCut", "After Effects"],
      result: "Scroll-stopping hook in the first second", // TODO(content)
    },
    {
      id: "p2",
      title: "Product Teaser Short", // TODO(content)
      category: "Shorts",
      year: "2026",
      aspect: "9:16",
      provider: "youtube",
      videoId: "721YIIXN-3w",
      thumb: "/work/thumb-2.svg",
      role: "Edit, captions, sound",
      tools: ["CapCut", "After Effects"],
      result: "85% average view duration", // TODO(content)
    },
    {
      id: "p9",
      title: "Reel Edit One", // TODO(content)
      category: "Shorts",
      year: "2026",
      aspect: "9:16",
      provider: "youtube",
      videoId: "4aonmG28uLc",
      thumb: "/work/thumb-5.svg",
      role: "Edit, captions, sound",
      tools: ["CapCut", "After Effects"],
      result: "Vertical edit made for Reels and Shorts", // TODO(content)
    },
    {
      id: "p10",
      title: "Reel Edit Two", // TODO(content)
      category: "Shorts",
      year: "2026",
      aspect: "9:16",
      provider: "youtube",
      videoId: "2Zdk-zTsuOs",
      thumb: "/work/thumb-5.svg",
      role: "Edit, captions, sound",
      tools: ["CapCut", "After Effects"],
      result: "Vertical edit made for Reels and Shorts", // TODO(content)
    },
  ] as Project[],

  // --- Tools (cards in "My Toolkit") ------------------------------------
  // color = icon tile background, accent = brand colour (letters, glow).
  tools: [
    {
      name: "Premiere Pro",
      short: "Pr",
      color: "#00005b",
      accent: "#ea77ff",
      category: "Video editing",
      use: "Cutting, pacing, sound mix and final delivery.",
    },
    {
      name: "After Effects",
      short: "Ae",
      color: "#00005b",
      accent: "#9999ff",
      category: "Motion graphics",
      use: "Animated captions, titles, transitions and effects.",
    },
    {
      name: "Photoshop",
      short: "Ps",
      color: "#001e36",
      accent: "#31a8ff",
      category: "Image editing",
      use: "Thumbnails, retouching and cover art.",
    },
    {
      name: "Illustrator",
      short: "Ai",
      color: "#330000",
      accent: "#ff9a00",
      category: "Vector design",
      use: "Logos, icons and graphics that stay sharp at any size.",
    },
    {
      name: "CapCut",
      short: "Cc",
      color: "#000000",
      accent: "#ffffff",
      category: "Quick social edits",
      use: "Fast reels and shorts with trending effects and captions.",
    },
  ] as Tool[],

  // --- Experience (Career timeline) ------------------------------------
  experience: [
    {
      role: "Freelance Video Editor", // TODO(content) your exact title
      company: "Self-employed",
      period: "2023",
      summary:
        "Edited reels, shorts and long-form videos for creators and small brands.", // TODO(content)
    },
    {
      role: "Video Editor", // TODO(content) your exact title
      company: "Flydesign Studio",
      period: "2024",
      summary:
        "Delivered social media videos, reels and ad creatives for the agency's clients.", // TODO(content)
    },
    {
      role: "Creative Director",
      company: "JeeVijay Technologies",
      period: "NOW",
      summary:
        "Leading social media video from concept to final cut: story, edit, motion graphics and delivery.", // TODO(content)
    },
  ] as ExperienceItem[],

  // --- Contact & social -------------------------------------------------
  contact: {
    email: "gauravvishwas224@gmail.com",
    phone: "+91 95882 68981",
    phoneHref: "tel:+919588268981",
  },
  social: {
    youtube: "https://www.youtube.com/", // TODO(content)
    vimeo: "https://vimeo.com/", // TODO(content)
    instagram: "https://www.instagram.com/", // TODO(content)
    linkedin: "https://www.linkedin.com/", // TODO(content)
    behance: "https://www.behance.net/", // TODO(content)
  },
  /** Resume / rate-card PDF in /public. "" hides the button. */
  resumeUrl: "", // TODO(content)
  year: new Date().getFullYear(),
} as const;

export type Site = typeof site;
