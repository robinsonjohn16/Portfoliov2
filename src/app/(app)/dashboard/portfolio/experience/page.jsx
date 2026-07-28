import { redirect } from "next/navigation";

/** Experience lives on the combined Profile & skills screen. */
export default function ExperienceRedirectPage() {
  redirect("/dashboard/portfolio/profile");
}
