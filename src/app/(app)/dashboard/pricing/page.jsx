import { redirect } from "next/navigation";

/** Pricing lives on /dashboard/billing when the user has not bought a plan. */
export default function PricingRedirectPage() {
  redirect("/dashboard/billing");
}
