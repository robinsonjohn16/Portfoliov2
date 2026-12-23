import { notFound } from "next/navigation";
import SampleGuard from "./SampleGuard";
import { TEMPLATES, getTemplateById } from "@/lib/templates";
import { getTemplateSample } from "@/lib/template-samples";

// One sample page per template, e.g. /template-demo/matchbox

export const dynamicParams = false;

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ name: t.machineName }));
}

export async function generateMetadata({ params }) {
  const template = getTemplateById((await params).name);
  return { title: `${template?.name ?? "Template"} template`, description: template?.description, robots: { index: false } };
}

export default async function TemplateDemoPage({ params }) {
  const template = getTemplateById((await params).name);
  if (!template) notFound();
  const { default: Template } = await import(`@/components/templates/${template.machineName}/page`);
  const portfolio =
    getTemplateSample(template.machineName) ??
    (await import(`@/components/templates/${template.machineName}/defaultPortfolio`)).defaultPortfolio;
  return (
    <SampleGuard name={template.machineName} lift={template.machineName === "deskmate"}>
      <Template portfolio={portfolio} />
    </SampleGuard>
  );
}
