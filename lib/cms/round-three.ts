import type { SiteContent, CmsProject } from "./types";
import type { ProjectImage } from "../project-galleries";

// Approved December 2 content for the offline demo and one-time CMS migration.
// Never applied on top of published CMS content: future edits remain authoritative.
export const roundThreeFeatured = [
  "pandora-las-vegas",
  "maison-margiela",
  "crumbl-conference",
  "crumbl-edmonton",
  "crumbl",
  "starry",
];
const cnc = "Lead Agency: CNC Agency | Photography by CNC Agency";
const peak = "Lead Agency: Peak End Creative | Photography by Crumbl";
// Reuse existing gallery assets for the requested thumbnails when available.
// This keeps gallery order intact and avoids duplicate mobile slideshow photos.
const existingCoverSources: Record<string, string[]> = {
  "crumbl-conference": [
    "/crumbl-conference/03.webp",
    "080783dc1b45c7921bdcd9a832cbe533ba98ea0c",
  ],
  crumbl: ["/crumbl/08.webp", "3a8883a1addc912042235831234c31329844fb5b"],
};
const covers: Record<string, ProjectImage> = {
  "crumbl-conference": {
    src: "/media/round-3/conference-cover.webp",
    width: 2200,
    height: 1467,
    alt: "Three attendees at the Crumbl Managers Conference photo booth",
    caption: "",
    position: "50% 50%",
  },
  "crumbl-edmonton": {
    src: "/media/round-3/edmonton-cover.webp",
    width: 1179,
    height: 1449,
    alt: "A dog beside the oversized pink cookie installation in Edmonton",
    caption: "",
    position: "50% 62%",
  },
  crumbl: {
    src: "/media/round-3/hq-cover.webp",
    width: 1760,
    height: 2200,
    alt: "Crumbl's oversized cookie and pink box display at its headquarters",
    caption: "",
    position: "50% 46%",
  },
};
const projectCopy: Record<
  string,
  Pick<CmsProject, "description" | "credit">
> = {
  "pandora-las-vegas": {
    description:
      "We served as CNC Agency's fabrication partner for the Lucky in Love Experience for Pandora’s Las Vegas flagship opening. The gamified experience featured a custom Jewel-ette wheel, giant playing cards, and other playful displays for the ribbon-cutting and grand opening event.",
    credit: cnc,
  },
  "maison-margiela": {
    description:
      "IMMRSV partnered with CNC Agency to bring Maison Margiela’s REPLICA fragrance activation to life in Los Angeles. Serving as the fabrication and logistics partner, our team supported the execution of a summer-inspired experience featuring a custom fragrance cart, vibrant citrus displays, and branded photo moments. The activation offered consumers a playful, multisensory introduction to the luxury fragrance collection.",
    credit: cnc,
  },
  "crumbl-conference": {
    description:
      "IMMRSV served as the fabrication and operations team for Crumbl's annual Managers Conference in Provo, UT. Bringing the “Back to School” theme to life, our team transformed traditional school furnishings into Crumbl-pink scenic elements, complemented by oversized cookies, custom photo moments, and a hidden classroom. The result was a playful, immersive brand environment that encouraged attendees to explore and discover the world of Crumbl.",
    credit: peak,
  },
  "crumbl-edmonton": {
    description:
      "To celebrate the launch of Crumbl's first store in Canada, IMMRSV was contracted as the fabrication, logistics, and operations partner for the week-long launch campaign in Edmonton, Alberta. Our team fabricated ten larger-than-life cookie sculptures and managed a week-long experiential campaign, inviting consumers to discover the installations throughout the city while enjoying complimentary cookies and branded giveaways. The activation generated significant buzz ahead of Crumbl’s first Canadian store opening: it distributed 2,500 cookie samples, grew the brand’s Canadian Instagram following by more than 600%, and drew crowds with wait times exceeding four hours on opening day.",
    credit: peak,
  },
  crumbl: {
    description:
      "In partnership with Peak End Creative, IMMRSV led the fabrication and installation of permanent branded environments spanning three floors of Crumbl’s new headquarters in Lindon, UT. From oversized cookie sculptures and iconic pink boxes to a 9-foot-tall mixer and interactive Cookie Discovery Wall, our team helped transform the corporate headquarters into an immersive expression of the Crumbl brand designed to engage employees, franchise partners, and visitors alike.",
    credit: peak,
  },
  starry: {
    description:
      "During the 2023 NBA All-Star Weekend in Salt Lake City, UT, we supported multiple agencies to bring PepsiCo’s newly launched STARRY brand to the basketball fans who descended on the city for the weekend. From fabrication, logistics, site procurement, staffing, and field operations, our team supported a series of consumer activations and mobile sampling experiences that collectively distributed more than 150,000 cans of STARRY throughout the city across 4 days.",
    credit: "Lead Agencies: Fuse Marketing, Motive",
  },
};

export function applyRoundThree(content: SiteContent): SiteContent {
  const updated = structuredClone(content);
  updated.settings.seoTitle =
    "IMMRSV | Scalable Experiential Production | SLC-Based";
  updated.home.sections = [
    { section: "work", enabled: true },
    ...updated.home.sections.filter(({ section }) => section !== "work"),
  ];
  updated.home.work.featuredProjects = [...roundThreeFeatured];
  updated.home.about = {
    title: "YOUR PROJECT.",
    emphasis: "SCALABLE\nPRODUCTION SUPPORT.",
    paragraphs: [
      "IMMRSV is an independent experiential production partner headquartered in Salt Lake City and working globally. Led by Nick Wirsching, we partner with agencies, brands, and creative studios to execute live events, custom builds, and multi-market activations.",
      "Designed to flex around your team's needs, we scale effortlessly from a single production lead or short planning sprint to end-to-end execution—delivering high-impact experiences on time and on budget.",
    ],
    photos: [],
    caption: "BIG IDEAS. REAL-WORLD EXPERIENCES.",
  };
  updated.home.services.items = [
    {
      title: "Project Management",
      icon: 0,
      text: "From initial planning through final execution, we keep the moving pieces moving. Budget development, financial management, permitting, vendor procurement, production schedules, and stakeholder communications—we handle the details, keep everyone aligned, and ensure your project stays on time and on budget.",
    },
    {
      title: "Strategy + Concepting",
      icon: 2,
      text: "Whether you're working from a fully developed brief or an idea scribbled on a napkin, we'll help determine the best path forward. We support creative ideation, feasibility assessments, site scouting, preliminary budgeting, and RFP development, ensuring concepts are as executable as they are impactful.",
    },
    {
      title: "Design + Build",
      icon: 4,
      text: "We bridge the gap between creative vision and physical execution. From concept drawings and 3D renderings to production artwork, engineering, and custom fabrication, we leverage our network of designers, in-house artisans, and specialty partners to bring experiences of all shapes and sizes to life.",
    },
    {
      title: "Logistics + Operations",
      icon: 1,
      text: "We do the heavy lifting and manage the often-overlooked details that make an experience possible. Transportation, freight, venue coordination, equipment rentals, site operations, installation, strike, and long-term asset storage—we manage what happens behind the scenes so everything runs smoothly out front.",
    },
    {
      title: "Specialty Staffing",
      icon: 3,
      text: "Great experiences require great people on the front lines. We tap into our extensive network of experienced producers, tour managers, field managers, skilled installation crews, brand ambassadors, and specialty talent to assemble the right team for your project, wherever it takes us.",
    },
    {
      title: "And Then Some...",
      icon: 5,
      text: "Not every project fits neatly into a box, and neither do we. We've done a lot of things, in a lot of places, for a lot of people. Whether you're navigating an unconventional production challenge, sourcing something unusual, or filling a gap within your team, we're always up for figuring it out.",
    },
  ];
  updated.home.clients.logos = updated.home.clients.logos.filter(
    (logo) => !/comfort cases/i.test(logo.name),
  );
  for (const [id, name, file] of [
    ["olay", "Olay", "olay.webp"],
    ["st-regis", "St Regis", "st-regis.png"],
    ["aptive", "Aptive", "aptive.svg"],
    ["swig", "Swig", "swig.webp"],
  ]) {
    if (
      !updated.home.clients.logos.some(
        (logo) => logo.name.toLowerCase() === name.toLowerCase(),
      )
    )
      updated.home.clients.logos.push({
        id,
        name,
        logo: `/media/clients/round-3/${file}`,
        previewTitle: "",
      });
  }
  updated.home.contact = {
    ...updated.home.contact,
    eyebrow: "LET’S CONNECT.",
    title: "Tell Us About\nYour Project.",
    description:
      "A first idea? A full brief? An extra set of hands? Let's talk about it.",
  };
  // Only change the six requested project overviews, credits, and thumbnails.
  // Existing routes, gallery order, role labels, and other projects stay intact.
  updated.projects = updated.projects.map((project) => {
    const copy = projectCopy[project.id];
    if (!copy) return project;
    const requestedCover = covers[project.id];
    const existingCover = project.gallery.find((image) =>
      (existingCoverSources[project.id] || []).some((source) =>
        image.src.includes(source),
      ),
    );
    const cover = requestedCover
      ? { ...requestedCover, src: existingCover?.src || requestedCover.src }
      : project.cover;
    return {
      ...project,
      ...copy,
      cover,
      image: cover.src,
      ...(project.id === "crumbl-edmonton"
        ? { video: "/media/round-3/edmonton-launch.mp4" }
        : {}),
    };
  });
  return updated;
}
