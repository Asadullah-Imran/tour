const CURRENCY = import.meta.env.VITE_CURRENCY || '৳';

export function formatMoney(amount) {
  const num = Number(amount) || 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(num));
  return num < 0 ? `-${CURRENCY}${formatted}` : `${CURRENCY}${formatted}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function toInputDate(dateStr) {
  const d = dateStr ? new Date(dateStr) : new Date();
  return d.toISOString().slice(0, 10);
}
