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
  /** Short label drawn on the 3D sphere (1-3 chars). */
  short: string;
  /** Brand-ish background colour for the sphere texture. */
  color: string;
}

export interface ProcessStep {
  title: string;
  text: string;
  /** Typical turnaround for this step, e.g. "Day 1". */
  timing: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company?: string;
}

export type ProjectCategory = "YouTube" | "Shorts" | "Ads" | "Motion";
export type ProjectAspect = "16:9" | "9:16";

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
    title: "Gaurav Vishwas - Creative Director | Social Media Video Director",
    description:
      "Gaurav Vishwas is a creative director and video director making scroll-stopping social media videos, reels and ads. Watch the showreel and get in touch.",
    url: "https://example.com", // TODO(content) production URL
    ogImage: "/og-image.jpg", // TODO(content) 1200x630 image placed in /public
  },

  // --- About ------------------------------------------------------------
  /** Portrait shown above the About text. Image lives in /public. "" hides it. */
  profile: { src: "/profile.jpg", alt: "Portrait of Gaurav Vishwas" },
  about:
    "I'm a creative director and social media video director from India. I plan, shoot-direct and edit reels, shorts and ads for creators and brands, handling the concept, cut, motion graphics and finishing in the Adobe suite.",

  // --- Showreel ---------------------------------------------------------
  showreel: {
    provider: "youtube" as ShowreelProvider,
    /** Video id or pasted share link (YouTube, Vimeo or Google Drive). Leave "" to show the "coming soon" state. */
    id: "DuMpCaoJuQY",
    title: "Showreel 2026", // TODO(content)
    /** Optional poster in /public (16:9). Falls back to the provider thumbnail. */
    poster: "",
  },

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
  ] as Project[],

  // --- Tools (3D tech stack spheres) -----------------------------------
  tools: [
    { name: "Premiere Pro", short: "Pr", color: "#2a0a6b" },
    { name: "After Effects", short: "Ae", color: "#1b0b52" },
    { name: "Photoshop", short: "Ps", color: "#00192e" },
    { name: "Illustrator", short: "Ai", color: "#3a1d00" },
    { name: "CapCut", short: "Cc", color: "#0a0a0a" },
  ] as Tool[],

  // --- Experience (Career timeline) ------------------------------------
  experience: [
    {
      role: "Freelance Video Editor",
      company: "Self-employed",
      period: "20XX",
      summary:
        "Edited long-form and short-form content for creators and small brands.", // TODO(content)
    },
    {
      role: "Video Editor",
      company: "Studio / Agency Name",
      period: "20XX",
      summary:
        "Delivered ad creatives and social cut-downs on weekly deadlines.", // TODO(content)
    },
    {
      role: "Senior Editor",
      company: "Company Name",
      period: "NOW",
      summary:
        "Leading edits end to end: story, pacing, colour, sound and delivery.", // TODO(content)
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
  /** "How I work" steps. An empty array hides the section. */
  process: [
    {
      title: "Brief",
      text: "We align on goals, audience, references and deadlines, and I collect your raw footage, brand assets and music.",
      timing: "Day 1",
    },
    {
      title: "Rough cut",
      text: "I assemble the story: pacing, structure and sound. You get a review link to watch and comment on.",
      timing: "Day 2-3",
    },
    {
      title: "Revisions",
      text: "I fold your notes into a refined cut, then add colour, motion graphics and the final mix.",
      timing: "Day 4-5",
    },
    {
      title: "Delivery",
      text: "Final masters exported for every platform you need, with project files and captions on request.",
      timing: "Day 6",
    },
  ] as ProcessStep[], // TODO(content): match your real workflow and turnaround
  /** Client testimonials. An empty array hides the section. */
  testimonials: [
    {
      quote:
        "Placeholder: replace this with a real client quote about the quality, speed and communication of your edits.",
      name: "Client Name",
      role: "Founder",
      company: "Channel or Brand",
    },
    {
      quote:
        "Placeholder: a second short testimonial. Specific results (watch time, views, sales) are more convincing than praise alone.",
      name: "Client Name",
      role: "Marketing Lead",
      company: "Company",
    },
    {
      quote:
        "Placeholder: a third testimonial, ideally from a different kind of client such as a creator, an agency or a brand.",
      name: "Client Name",
      role: "Creative Director",
      company: "Agency",
    },
  ] as Testimonial[], // TODO(content): real quotes, with permission
  /** Resume / rate-card PDF in /public. "" hides the button. */
  resumeUrl: "", // TODO(content)
  year: new Date().getFullYear(),
} as const;

export type Site = typeof site;
