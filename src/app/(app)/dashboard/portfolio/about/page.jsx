import { redirect } from "next/navigation";

/** About & skills live on the combined Profile & skills screen. */
export default function AboutRedirectPage() {
  redirect("/dashboard/portfolio/profile");
}
