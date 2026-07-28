import { redirect } from "next/navigation";

/** AI import was removed — send old links to the dashboard. */
export default function ImportRedirectPage() {
  redirect("/dashboard/overview");
}
