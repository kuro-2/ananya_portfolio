import type { AssetKey } from "../lib/assets";

export type NavSection = {
  id: string;
  /** Where the link goes. Cover, About and Contents form the opening scroll on "/"; every chapter has its own page. */
  path: string;
  label: string;
  num?: string;
  color: string;
  /** Artwork used for hover previews and the "next chapter" banner. */
  preview?: AssetKey;
  previewAlt?: string;
};

/** Section order mirrors the PDF exactly. */
export const sections: NavSection[] = [
  { id: "home", path: "/", label: "Cover", color: "#eaab2a" },
  { id: "about", path: "/#about", label: "About Me", color: "#f6e6cf" },
  { id: "contents", path: "/#contents", label: "Table of Contents", color: "#1e8084" },
  { id: "typography", path: "/typography", label: "Typography", num: "01", color: "#eb6213", preview: "custom-alphabet", previewAlt: "Hand-drawn custom alphabet" },
  { id: "logofolio", path: "/logo-design", label: "Logo Design", num: "02", color: "#ecae2c", preview: "velune-hero", previewAlt: "Velune brand identity" },
  { id: "social-media", path: "/social-media", label: "Social Media", num: "03", color: "#1e8084", preview: "stackd-instagram-mockup", previewAlt: "Stack'd Instagram feed mockup" },
  { id: "posters", path: "/posters", label: "Posters", num: "04", color: "#d24028", preview: "sock-racing-wall-mockup", previewAlt: "Sock Racing poster on a wall" },
  { id: "print-media", path: "/print-media", label: "Print Media", num: "05", color: "#e86420", preview: "macbeth-book-mockup", previewAlt: "Macbeth book cover mockup" },
  { id: "packaging", path: "/packaging", label: "Packaging Design", num: "06", color: "#208084", preview: "anyaberry-lifestyle", previewAlt: "Anyaberry drink packaging" },
  { id: "contact", path: "/contact", label: "Get in Touch", color: "#eb6213", preview: "telephone", previewAlt: "Orange rotary telephone" },
];

/** Sections that live on their own page, in reading order. */
export const chapters = sections.filter((s) => !s.path.startsWith("/#") && s.path !== "/");

export const sectionById = (id: string) => sections.find((s) => s.id === id);
/** Matches "/posters" as well as "/#about". */
export const sectionForUrl = (pathAndHash: string) => sections.find((s) => s.path === pathAndHash) ?? sections.find((s) => s.path === pathAndHash.split("#")[0]);

export const contact = {
  // The PDF's contact page reads "ananyasigha909@gmail.com" (missing "n"); the resume
  // supplied with the brief confirms the working address below.
  email: "ananyasingha909@gmail.com",
  phone: "+91 7086442931",
  phoneHref: "tel:+917086442931",
  behance: "https://www.behance.net/ananyasingha3",
  linkedin: "https://www.linkedin.com/in/ananya-singha-b7751a3a2",
  resume: "/Ananya-Singha-Resume.pdf",
};
