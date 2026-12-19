import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./sanity/env";

// Enables the Sanity CLI in this repo, e.g.
//   npx sanity schema validate
//   npx sanity dataset export production backup.tar.gz
export default defineCliConfig({ api: { projectId, dataset } });
