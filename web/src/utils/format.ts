export const formatPrice = (pence: number): string => `£${(pence / 100).toFixed(2)}`;

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
