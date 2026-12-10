import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { ProjectsGrid } from "@/widgets/ProjectsGrid";
import { CTABand } from "@/widgets/CTABand";
import { SectionDivider } from "@/widgets/SectionDivider";
import { getAllProjects } from "@/entities/project";

export const metadata = {
  title: "Проекты",
  description:
    "Портфолио поставок театральных и зрительских кресел: дома культуры, концертные залы, ВУЗ-аудитории по всей Беларуси.",
};

export default function ProektyPage() {
  const projects = getAllProjects();
  return (
    <PageShell crumbs={[{ label: "Проекты" }]}>
      <ProjectsGrid projects={projects} />
      <SectionDivider />
      <CTABand />
    </PageShell>
  );
}
