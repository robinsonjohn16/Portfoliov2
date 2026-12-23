import { notFound } from "next/navigation";
import SampleGuard from "./SampleGuard";
import { TEMPLATES, getTemplateById } from "@/lib/templates";

// Sample pages for the templates that ship a cover picture, e.g. /template-demo/matchbox
const hasDemo = (t) => t?.image?.startsWith("/templates/covers/");

export const dynamicParams = false;

export function generateStaticParams() {
  return TEMPLATES.filter(hasDemo).map((t) => ({ name: t.machineName }));
}

export async function generateMetadata({ params }) {
  const template = getTemplateById((await params).name);
  return { title: `${template?.name ?? "Template"} template`, description: template?.description, robots: { index: false } };
}

export default async function TemplateDemoPage({ params }) {
  const template = getTemplateById((await params).name);
  if (!hasDemo(template)) notFound();
  const [{ default: Template }, { defaultPortfolio }] = await Promise.all([
    import(`@/components/templates/${template.machineName}/page`),
    import(`@/components/templates/${template.machineName}/defaultPortfolio`),
  ]);
  return (
    <SampleGuard lift={template.machineName === "deskmate"}>
      <Template portfolio={defaultPortfolio} />
    </SampleGuard>
  );
}
