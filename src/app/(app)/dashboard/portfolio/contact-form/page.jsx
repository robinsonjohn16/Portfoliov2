import { redirect } from "next/navigation";

export default function ContactFormRedirect() {
  redirect("/dashboard/portfolio/contact?tab=form");
}
