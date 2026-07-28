import { redirect } from "next/navigation";

/** Section visibility lives on the combined Navigation screen. */
export default function SectionsRedirectPage() {
  redirect("/dashboard/portfolio/navbar");
}
