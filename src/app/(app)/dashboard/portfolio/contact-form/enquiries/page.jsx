import { redirect } from "next/navigation";

export default function EnquiriesRedirect() {
  redirect("/dashboard/portfolio/contact?tab=enquiries");
}
