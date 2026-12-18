const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Jakarta',
});

export function formatTanggal(isoString: string | null | undefined): string {
  if (!isoString) {
    return '-';
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }
  return dateFormatter.format(parsed);
}

export function formatTanggalWaktu(isoString: string | null | undefined): string {
  if (!isoString) {
    return '-';
  }
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }
  return `${dateTimeFormatter.format(parsed)} WIB`;
}
