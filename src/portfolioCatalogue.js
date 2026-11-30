import { about, aoStudioProjectSlugs, workProjects } from "./data.js";

export const PROJECT_CATALOGUE_ROUTE = "project-log";
export const WORK_EXPERIENCE_ROUTE = "work-experience";
export const AO_STUDIO_CLIENTS_ROUTE = "ao-studio/clients";

export const projectLogRecords = workProjects
  .filter(project => !project.parentSlug)
  .sort((a, b) => Number(b.slug === "utopia-vinyl") - Number(a.slug === "utopia-vinyl"));

const studioProject = {
  slug: "ao-studio",
  title: "AO Studio",
  status: "Ongoing",
  coverEyebrow: "Independent creative production",
  coverImage: "/projects/ao-studio/ao-studio-wordmark-dark.png",
  role: "Founder · Creative Director · Designer · Developer",
  description: "My creative production practice for brand identity, photography, film, and digital experiences.",
};

export const independentProjects = [
  studioProject,
  projectLogRecords.find(project => project.slug === "utopia-vinyl"),
];

const employmentByProject = new Map(about.experience.flatMap(experience =>
  (experience.projectSlugs || []).map(slug => [slug, experience]),
));

export const workExperienceProjects = projectLogRecords.filter(project =>
  !aoStudioProjectSlugs.includes(project.slug) && employmentByProject.has(project.slug),
);

export function isOngoing(item) {
  return /ongoing|present/i.test(`${item.status || ""} ${item.period || ""}`);
}

export function isOngoingExperience(project) {
  return isOngoing(employmentByProject.get(project.slug) || project);
}

export function collectionForProject(project) {
  const slug = project.parentSlug || project.slug;
  if (aoStudioProjectSlugs.includes(slug)) return { route: "ao-studio", label: "AO Studio" };
  if (workExperienceProjects.some(item => item.slug === slug)) return { route: WORK_EXPERIENCE_ROUTE, label: "Work Experience" };
  return { route: PROJECT_CATALOGUE_ROUTE, label: "Projects" };
}
