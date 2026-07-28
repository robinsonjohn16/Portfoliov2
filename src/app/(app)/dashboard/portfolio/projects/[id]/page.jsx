'use client';

import { useParams } from "next/navigation";
import ProjectsPage from "../page";

export default function EditProjectPage() {
  const { id } = useParams();
  return <ProjectsPage editorOnly editId={id} />;
}
