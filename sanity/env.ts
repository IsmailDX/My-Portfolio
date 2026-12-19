// Shared by the Next.js app and the embedded Studio. Defaults keep the site
// working without any .env file; override them per environment if needed.
export const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "swjv2bjr";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-25";
