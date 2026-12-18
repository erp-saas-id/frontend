const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const integerFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return rupiahFormatter.format(safeAmount).replaceAll('\u00a0', ' ');
}

export function formatAngka(value: number): string {
  const safeValue = Number.isFinite(value) ? Math.trunc(value) : 0;
  return integerFormatter.format(safeValue).replaceAll('\u00a0', ' ');
}

export function parseIntegerInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }
  if (!/^-?\d+$/.test(trimmed)) {
    return null;
  }
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}
