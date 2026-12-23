import { Domain } from "@/models/domain.model";

/**
 * True when another portfolio also holds this address. The index on Domain is per
 * portfolio, so two requests can both pass the "is it free?" check and both write.
 * Look again after writing: whoever wrote second always sees the other one.
 */
export async function isSubdomainContested(domain, portfolioId) {
  return Boolean(
    await Domain.exists({ domain, type: "subdomain", portfolioId: { $ne: portfolioId } })
  );
}

/** Move a portfolio to a new subdomain. Returns false (and changes nothing) when it is taken. */
export async function claimSubdomain({ portfolioId, userId, slug, rootHost, current }) {
  const domain = `${slug}.${rootHost}`;
  const filter = { portfolioId, type: "subdomain" };
  // Upsert: a portfolio restored without its subdomain has no record yet.
  await Domain.updateOne(
    filter,
    {
      $set: { domain, slug },
      $setOnInsert: { userId, isPrimary: true, verified: true },
    },
    { upsert: true }
  );
  if (!(await isSubdomainContested(domain, portfolioId))) return true;

  if (current) await Domain.updateOne(filter, { $set: { domain: current.domain, slug: current.slug } });
  else await Domain.deleteOne(filter);
  return false;
}
