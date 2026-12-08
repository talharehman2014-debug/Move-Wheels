export function formatPkrServer(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-IN')}`;
}

export function buildListingSlug(year: number, make: string, model: string, city: string): string {
  return `${year}-${make}-${model}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function normalizeListingPayload(input: {
  title: string;
  make: string;
  model: string;
  year: number;
  city: string;
  pricePkr: number;
  description: string;
}) {
  return {
    slug: buildListingSlug(input.year, input.make, input.model, input.city),
    formattedPricePkr: formatPkrServer(input.pricePkr),
    sanitizedTitle: input.title.replace(/[<>]/g, '').trim(),
    sanitizedDescription: input.description.replace(/[<>]/g, '').trim(),
  };
}
