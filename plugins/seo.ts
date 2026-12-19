import type { Plugin } from "vite";
import { site } from "../src/data/site";

/**
 * Build-time SEO / AEO / GEO generator.
 *
 * Everything is derived from src/data/site.ts so there is one source of truth:
 *  - <head> tags (title, description, canonical, Open Graph, Twitter, robots)
 *  - JSON-LD @graph (Person, WebSite, ProfilePage, ProfessionalService, videos, FAQ)
 *  - a crawlable HTML copy of the page content inside #root (replaced by React on
 *    mount; it mirrors the visible content, so it is not cloaking)
 *  - sitemap.xml, robots.txt, llms.txt, llms-full.txt, site.webmanifest
 */

const ORIGIN = site.seo.url.replace(/\/+$/, "");
const abs = (p: string) => (/^https?:\/\//.test(p) ? p : `${ORIGIN}${p.startsWith("/") ? "" : "/"}${p}`);

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Safe to embed inside <script type="application/ld+json">. */
const jsonLd = (o: unknown) => JSON.stringify(o, null, 2).replace(/</g, "\\u003c");

const ytId = (raw: string) => {
  const m = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : /^[\w-]{11}$/.test(raw) ? raw : "";
};

/** Only keep profile links that point to a real profile (not a bare platform homepage). */
const sameAs = Object.values(site.social).filter((u) =>
  /^https?:\/\/[^/]+\/[^/?#]+/.test(u)
);

const { city, region, country, countryCode } = site.location;
const ROLE = "Video Editor & Creative Director";
const personId = `${ORIGIN}/#person`;
const siteId = `${ORIGIN}/#website`;
const pageId = `${ORIGIN}/#webpage`;

interface Video {
  id: string;
  title: string;
  desc: string;
  year?: string;
}
const videos: Video[] = [
  ...(ytId(site.showreel.id)
    ? [
        {
          id: ytId(site.showreel.id),
          title: `${site.brand} ${site.showreel.title}`,
          desc: `Showreel of ${site.brand}, ${ROLE.toLowerCase()} based in ${city}, ${country}.`,
        },
      ]
    : []),
  ...site.projects
    .filter((p) => p.provider === "youtube" && ytId(p.videoId))
    .map((p) => ({
      id: ytId(p.videoId),
      title: p.title,
      desc: `${p.category} video (${p.year}) edited by ${site.brand}. Role: ${p.role}. Tools: ${p.tools.join(", ")}.`,
      year: p.year,
    })),
];

const graph = () => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": personId,
    name: site.brand,
    jobTitle: ROLE,
    description: site.about,
    url: `${ORIGIN}/`,
    image: { "@type": "ImageObject", url: abs(site.profile.src), caption: site.profile.alt },
    email: site.contact.email,
    telephone: site.contact.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: city,
      addressRegion: region,
      addressCountry: countryCode,
    },
    worksFor: { "@type": "Organization", name: site.company.name },
    knowsAbout: site.seo.topics,
    knowsLanguage: "en",
    ...(sameAs.length ? { sameAs } : {}),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "WebSite",
        "@id": siteId,
        url: `${ORIGIN}/`,
        name: site.brand,
        description: site.seo.description,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": pageId,
        url: `${ORIGIN}/`,
        name: site.seo.title,
        description: site.seo.description,
        inLanguage: "en",
        dateModified: lastmod,
        isPartOf: { "@id": siteId },
        mainEntity: { "@id": personId },
        primaryImageOfPage: { "@type": "ImageObject", url: abs(site.seo.ogImage), width: 1200, height: 630 },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${ORIGIN}/#service`,
        name: `${site.brand} - Video Editing`,
        url: `${ORIGIN}/`,
        image: abs(site.seo.ogImage),
        description: site.seo.description,
        provider: { "@id": personId },
        email: site.contact.email,
        telephone: site.contact.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: city,
          addressRegion: region,
          addressCountry: countryCode,
        },
        serviceType: ["Video editing", "Reels editing", "YouTube Shorts editing", "Motion graphics", "Color grading"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Video editing services",
          itemListElement: site.services.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.title, description: s.description },
          })),
        },
      },
      {
        "@type": "ItemList",
        "@id": `${ORIGIN}/#work`,
        name: `Video work by ${site.brand}`,
        itemListElement: videos.map((v, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "VideoObject",
            name: v.title,
            description: v.desc,
            thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
            embedUrl: `https://www.youtube.com/embed/${v.id}`,
            contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
            creator: { "@id": personId },
          },
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${ORIGIN}/#faq`,
        mainEntity: site.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
};

const head = () => `
    <title>${esc(site.seo.title)}</title>
    <meta name="description" content="${esc(site.seo.description)}" />
    <meta name="author" content="${esc(site.brand)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="${ORIGIN}/" />
    <meta name="geo.region" content="${countryCode}-RJ" />
    <meta name="geo.placename" content="${esc(city)}" />
    <meta property="og:type" content="profile" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:site_name" content="${esc(site.brand)}" />
    <meta property="og:title" content="${esc(site.seo.title)}" />
    <meta property="og:description" content="${esc(site.seo.description)}" />
    <meta property="og:url" content="${ORIGIN}/" />
    <meta property="og:image" content="${abs(site.seo.ogImage)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(site.seo.ogImageAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(site.seo.title)}" />
    <meta name="twitter:description" content="${esc(site.seo.description)}" />
    <meta name="twitter:image" content="${abs(site.seo.ogImage)}" />
    <meta name="twitter:image:alt" content="${esc(site.seo.ogImageAlt)}" />
    <script type="application/ld+json">
${jsonLd(graph())}
    </script>`;

/** Crawlable copy of the page. Same facts as the React UI, minus unverified claims. */
const staticBody = () => {
  const watch = (id: string) => `https://www.youtube.com/watch?v=${id}`;
  const work = site.projects
    .map((p) => {
      const id = p.provider === "youtube" ? ytId(p.videoId) : "";
      const t = id ? `<a href="${watch(id)}">${esc(p.title)}</a>` : esc(p.title);
      return `<li>${t} - ${esc(p.category)}, ${esc(p.year)}. ${esc(p.role)}. Tools: ${esc(p.tools.join(", "))}.</li>`;
    })
    .join("");
  const show = ytId(site.showreel.id)
    ? `<p><a href="${watch(ytId(site.showreel.id))}">${esc(site.showreel.title)}</a></p>`
    : "";
  return `<div id="seo-static"><style>#seo-static{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}</style><noscript><style>#seo-static{position:static;width:auto;height:auto;overflow:visible;clip:auto;white-space:normal;color:#fff;font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:0 auto;padding:24px}#seo-static a{color:#c2a4ff}</style></noscript><main>
<h1>${esc(site.brand)} - ${esc(ROLE)} in ${esc(city)}, ${esc(country)}</h1>
<p>${esc(site.about)}</p>
<nav aria-label="Sections"><a href="#about">About</a> <a href="#work">Work</a> <a href="#contact">Contact</a></nav>
<section><h2>Services</h2>${site.services
    .map((s) => `<h3>${esc(s.title)}</h3><p>${esc(s.description)}</p><p>${esc(s.tags.join(", "))}</p>`)
    .join("")}</section>
<section><h2>Showreel</h2>${show}</section>
<section><h2>Selected work</h2><ul>${work}</ul></section>
<section><h2>Editing workflow</h2><ol>${site.workflow
    .map((w) => `<li><strong>${esc(w.title)}</strong> (${esc(w.tool)}): ${esc(w.text)}</li>`)
    .join("")}</ol></section>
<section><h2>Toolkit</h2><ul>${site.tools
    .map((t) => `<li><strong>${esc(t.name)}</strong> - ${esc(t.category)}: ${esc(t.use)}</li>`)
    .join("")}</ul></section>
<section><h2>Experience</h2><ul>${site.experience
    .map((e) => `<li>${esc(e.role)}, ${esc(e.company)} (${esc(e.period)}). ${esc(e.summary)}</li>`)
    .join("")}</ul></section>
<section><h2>Frequently asked questions</h2>${site.faq
    .map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`)
    .join("")}</section>
<section id="contact-static"><h2>Contact</h2><p>Email: <a href="mailto:${esc(site.contact.email)}">${esc(site.contact.email)}</a></p><p>Phone: <a href="${esc(site.contact.phoneHref)}">${esc(site.contact.phone)}</a></p><p>Location: ${esc(city)}, ${esc(region)}, ${esc(country)}</p></section>
</main></div>`;
};

const llmsTxt = () => `# ${site.brand}

> ${site.seo.description}

${site.brand} is a ${ROLE.toLowerCase()} based in ${city}, ${region}, ${country}. Creative Director at ${site.company.name}.

## Pages
- [Portfolio home](${ORIGIN}/): about, services, work, toolkit, FAQ and contact
- [Full plain-text summary](${ORIGIN}/llms-full.txt): everything on the site in one file

## Contact
- Email: ${site.contact.email}
- Phone: ${site.contact.phone}
${sameAs.map((u) => `- Profile: ${u}`).join("\n")}
`;

const llmsFull = () => `# ${site.brand} - ${ROLE}

${site.about}

Location: ${city}, ${region}, ${country}
Current role: Creative Director, ${site.company.name}
Topics: ${site.seo.topics.join(", ")}

## Services
${site.services.map((s) => `### ${s.title}\n${s.description}\nTags: ${s.tags.join(", ")}`).join("\n\n")}

## Selected work
${site.projects
  .map((p) => {
    const id = p.provider === "youtube" ? ytId(p.videoId) : "";
    return `- ${p.title} (${p.category}, ${p.year}). Role: ${p.role}. Tools: ${p.tools.join(", ")}.${id ? ` Video: https://www.youtube.com/watch?v=${id}` : ""}`;
  })
  .join("\n")}

## Editing workflow
${site.workflow.map((w, i) => `${i + 1}. ${w.title} (${w.tool}): ${w.text}`).join("\n")}

## Toolkit
${site.tools.map((t) => `- ${t.name} (${t.category}): ${t.use}`).join("\n")}

## Experience
${site.experience.map((e) => `- ${e.role}, ${e.company} (${e.period}): ${e.summary}`).join("\n")}

## FAQ
${site.faq.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}

## Contact
Email: ${site.contact.email}
Phone: ${site.contact.phone}
`;

const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

const robotsTxt = () => `User-agent: *
Allow: /

${AI_BOTS.map((b) => `User-agent: ${b}\nAllow: /`).join("\n\n")}

Sitemap: ${ORIGIN}/sitemap.xml
`;

const sitemapXml = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${ORIGIN}/</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
    <image:image><image:loc>${abs(site.seo.ogImage)}</image:loc></image:image>
    <image:image><image:loc>${abs(site.profile.src)}</image:loc></image:image>
  </url>
</urlset>
`;

const manifest = () =>
  JSON.stringify(
    {
      name: `${site.brand} - ${ROLE}`,
      short_name: site.brand,
      description: site.seo.description,
      start_url: "/",
      display: "browser",
      background_color: "#0b080c",
      theme_color: "#0b080c",
      icons: [
        { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    null,
    2
  );

export default function seoPlugin(): Plugin {
  return {
    name: "site-seo",
    transformIndexHtml: {
      order: "post",
      handler: (html) => html.replace("<!--SEO_HEAD-->", head()).replace("<!--SEO_STATIC-->", staticBody()),
    },
    generateBundle() {
      const files: Record<string, string> = {
        "robots.txt": robotsTxt(),
        "sitemap.xml": sitemapXml(),
        "llms.txt": llmsTxt(),
        "llms-full.txt": llmsFull(),
        "site.webmanifest": manifest(),
      };
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
