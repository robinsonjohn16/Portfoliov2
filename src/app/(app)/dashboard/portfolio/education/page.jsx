import { redirect } from "next/navigation";

/** Education lives on the combined Profile & skills screen. */
export default function EducationRedirectPage() {
  redirect("/dashboard/portfolio/profile");
}
