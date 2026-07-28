import { redirect } from "next/navigation";

/** Domain feature ships in a later push — keep route but hide UI. */
export default function DomainsPage() {
  redirect("/dashboard/overview");
}
