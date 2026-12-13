
export function getExpireDate(dateString: string): Date {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date string: "${dateString}"`);
  }

  date.setUTCDate(date.getUTCDate() + 30);

  return date;
}
