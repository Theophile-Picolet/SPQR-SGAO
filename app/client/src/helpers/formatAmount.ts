const euros = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  trailingZeroDisplay: "stripIfInteger",
});

// 16200 gives "16 200 €" (French grouping), 16200.5 gives "16 200,50 €"
export function formatAmount(amount: number): string {
  return euros.format(amount);
}
