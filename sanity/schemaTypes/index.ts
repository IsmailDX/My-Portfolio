import { fieldTypes } from "./fieldTypes";
import { contactSection, introduction, skillsSection, storyHero } from "./sections";
import { education } from "./education";
import { skill } from "./skill";
import { experience } from "./experience";
import { certificate } from "./certificate";
import { projects } from "./projects";
import { tool } from "./tool";

export const schemaTypes = [
  ...fieldTypes,
  storyHero,
  introduction,
  education,
  skill,
  skillsSection,
  experience,
  certificate,
  projects,
  tool,
  contactSection,
];
