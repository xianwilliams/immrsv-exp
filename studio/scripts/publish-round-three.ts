import { createReadStream } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getCliClient } from "sanity/cli";
import { defaultContent } from "../../lib/cms/defaults";
import { applyRoundThree, roundThreeFeatured } from "../../lib/cms/round-three";

// Run from studio with --with-user-token. Dry-run unless explicitly --apply.
// This publishes only Nick's approved December 2 copy/media, preserving all
// other content. A revision guard prevents overwriting concurrent edits.
const client = getCliClient({ apiVersion: "2026-11-01" }).withConfig({
  useCdn: false,
  perspective: "raw",
});
const config = client.config();
if (
  config.projectId !== "mp1drxt3" ||
  config.dataset !== "production" ||
  !config.token
)
  throw new Error("Use the authenticated IMMRSV production project.");
const root = fileURLToPath(new URL("../../", import.meta.url));
const content = applyRoundThree(defaultContent);
const documents = await client.fetch<any[]>(
  '*[_type in ["homepage", "siteSettings", "project", "clientLogo"]]',
);
const byId = new Map(documents.map((doc) => [doc._id, doc]));
const home = byId.get("homepage");
const settings = byId.get("siteSettings");
if (!home || !settings)
  throw new Error("Missing published homepage or settings.");
const projects = roundThreeFeatured.map((slug) => {
  const doc = documents.find(
    (item) =>
      item._type === "project" &&
      item.slug?.current === slug &&
      !item._id.startsWith("drafts."),
  );
  if (!doc) throw new Error(`Missing published project: ${slug}`);
  return doc;
});
const touched = [home, settings, ...projects];
for (const doc of touched) {
  if (byId.has(`drafts.${doc._id}`))
    throw new Error(
      `Unpublished edits exist for ${doc._id}; publish or resolve them first.`,
    );
}
const additions = content.home.clients.logos.filter((logo) =>
  logo.logo.startsWith("/media/clients/round-3/"),
);
const existingLogo = (name: string) =>
  documents.find(
    (doc) =>
      doc._type === "clientLogo" &&
      doc.name?.toLowerCase() === name.toLowerCase() &&
      !doc._id.startsWith("drafts."),
  );
for (const logo of additions) {
  const existing = existingLogo(logo.name);
  if (
    existing &&
    (existing.enabled === false || byId.has(`drafts.${existing._id}`))
  )
    throw new Error(
      `Resolve existing hidden/draft logo before importing: ${logo.name}`,
    );
}
console.info(
  JSON.stringify(
    {
      project: config.projectId,
      dataset: config.dataset,
      updates: touched.map((d) => d._id),
      newLogos: additions
        .filter((l) => !existingLogo(l.name))
        .map((l) => l.name),
      media: "Requested cover images, four logos, and Edmonton video only",
    },
    null,
    2,
  ),
);
if (!process.argv.includes("--apply")) {
  console.info("Dry run complete. No uploads or document changes.");
  process.exit(0);
}
const backupDir = path.join(root, "qa", "sanity-backups");
await mkdir(backupDir, { recursive: true });
await writeFile(
  path.join(backupDir, `before-round-three-${Date.now()}.json`),
  JSON.stringify(documents, null, 2),
  { mode: 0o600 },
);

async function upload(src: string, type: "image" | "file") {
  if (!src.startsWith("/media/"))
    throw new Error("Only approved local assets can be imported.");
  const asset = await client.assets.upload(
    type,
    createReadStream(path.join(root, "public", src)),
    { filename: path.basename(src) },
  );
  return { _type: "reference", _ref: asset._id };
}
const reference = (_ref: string, _key: string) => ({
  _type: "reference",
  _ref,
  _key,
});
let transaction = client.transaction();
const logoRefs = (home.clients?.logos || []).filter(
  (ref: any) => !/comfort cases/i.test(byId.get(ref._ref)?.name || ""),
);
for (const logo of additions) {
  const existing = existingLogo(logo.name);
  const id = existing?._id || `clientLogo-${logo.id}`;
  if (!existing) {
    if (byId.has(id) || byId.has(`drafts.${id}`))
      throw new Error(`Logo ID conflict: ${id}`);
    transaction = transaction.create({
      _id: id,
      _type: "clientLogo",
      enabled: true,
      name: logo.name,
      logo: {
        _type: "editorialImage",
        asset: await upload(logo.logo, "image"),
        alt: logo.name,
      },
    });
  }
  if (!logoRefs.some((ref: any) => ref._ref === id))
    logoRefs.push(reference(id, logo.id));
}
transaction = transaction.patch(settings._id, (p) =>
  p.ifRevisionId(settings._rev).set({ seoTitle: content.settings.seoTitle }),
);
const workSection = home.sections.find((s: any) => s.section === "work") || {
  _key: "work",
  _type: "homeSection",
  section: "work",
};
transaction = transaction.patch(home._id, (p) =>
  p.ifRevisionId(home._rev).set({
    sections: [
      { ...workSection, enabled: true },
      ...home.sections.filter((s: any) => s.section !== "work"),
    ],
    "work.featuredProjects": projects.map((project) =>
      reference(project._id, project.slug.current),
    ),
    "about.title": content.home.about.title,
    "about.emphasis": content.home.about.emphasis,
    "about.paragraphs": content.home.about.paragraphs,
    "about.photos": [],
    "services.items": content.home.services.items.map((service, i) => ({
      ...service,
      _type: "service",
      _key: `service-${i + 1}`,
    })),
    "clients.logos": logoRefs,
    "contact.eyebrow": content.home.contact.eyebrow,
    "contact.title": content.home.contact.title,
    "contact.description": content.home.contact.description,
  }),
);
for (const doc of projects) {
  const updated = content.projects.find((p) => p.id === doc.slug.current)!;
  const changes: Record<string, unknown> = {
    description: updated.description,
    credit: updated.credit,
  };
  if (["crumbl-conference", "crumbl-edmonton", "crumbl"].includes(updated.id)) {
    const hash =
      updated.id === "crumbl-conference"
        ? "080783dc1b45c7921bdcd9a832cbe533ba98ea0c"
        : updated.id === "crumbl"
          ? "3a8883a1addc912042235831234c31329844fb5b"
          : "";
    const original =
      hash &&
      doc.gallery?.find((image: any) => image.asset?._ref.includes(hash));
    const localCover = {
      "crumbl-conference": "/media/round-3/conference-cover.webp",
      "crumbl-edmonton": "/media/round-3/edmonton-cover.webp",
      crumbl: "/media/round-3/hq-cover.webp",
    }[updated.id]!;
    changes.coverImage = {
      _type: "editorialImage",
      asset: original?.asset || (await upload(localCover, "image")),
      alt: updated.cover.alt,
      position: updated.cover.position,
      caption: "",
    };
  }
  if (updated.id === "crumbl-edmonton")
    changes.video = {
      _type: "file",
      asset: await upload("/media/round-3/edmonton-launch.mp4", "file"),
    };
  transaction = transaction.patch(doc._id, (p) =>
    p.ifRevisionId(doc._rev).set(changes),
  );
}
const result = await transaction.commit();
console.info(
  `Published approved content in transaction ${result.transactionId}. Backup saved in ignored qa/sanity-backups/.`,
);
