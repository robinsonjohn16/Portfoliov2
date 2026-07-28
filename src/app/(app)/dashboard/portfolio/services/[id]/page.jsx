'use client';

import { useParams } from "next/navigation";
import ServicesPage from "../page";

export default function EditServicePage() {
  const { id } = useParams();
  return <ServicesPage editorOnly editId={id} />;
}
