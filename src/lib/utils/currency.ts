const formatterCache = new Map<string, Intl.NumberFormat>();

export function formatMoneyMinor(
  amountMinor: number,
  currency = 'INR',
  options: { freeLabel?: string } = {},
): string {
  if (amountMinor <= 0 && options.freeLabel) {
    return options.freeLabel;
  }

  const normalizedCurrency = currency.toUpperCase();
  const locale = normalizedCurrency === 'INR' ? 'en-IN' : 'en-US';
  const isWholeUnit = amountMinor % 100 === 0;
  const cacheKey = `${locale}:${normalizedCurrency}:${isWholeUnit ? '0' : '2'}`;

  let formatter = formatterCache.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: normalizedCurrency,
      minimumFractionDigits: isWholeUnit ? 0 : 2,
      maximumFractionDigits: isWholeUnit ? 0 : 2,
    });
    formatterCache.set(cacheKey, formatter);
  }

  return formatter.format(amountMinor / 100);
}

export function formatDiscountPercent(
  priceMinor: number,
  compareAtMinor: number | null,
): number | null {
  if (!compareAtMinor || compareAtMinor <= priceMinor || compareAtMinor <= 0) {
    return null;
  }
  return Math.round(((compareAtMinor - priceMinor) / compareAtMinor) * 100);
}
