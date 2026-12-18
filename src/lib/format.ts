export function formatLKR(amount: number): string {
  return `LKR ${Number(amount).toLocaleString("en-US")}`;
}
