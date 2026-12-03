import { resumeData } from "@portfolio/resume-content";

import { createAgentTextResponse } from "@/lib/agent-surfaces/response";
import { getSiteOrigin } from "@/lib/agent-surfaces/site-url";
import { buildLlmsFullText } from "@/lib/agent-surfaces/text";
import { buildPageContent } from "@/lib/site/build-site";
import { projectsPageContent } from "@/lib/site/projects-site";

export const revalidate = 86400;

export function GET() {
  return createAgentTextResponse(
    buildLlmsFullText({
      origin: getSiteOrigin(),
      resume: resumeData,
      projects: projectsPageContent,
      build: buildPageContent,
    }),
  );
}
