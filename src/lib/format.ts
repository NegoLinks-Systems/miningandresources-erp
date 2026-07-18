import { useApp } from './store'

export function useMoney() {
  const sym = useApp((s) => s.org.currencySymbol)
  return (n: number) => `${sym}${compact(n)}`
}

export function compact(n: number): string {
  if (Math.abs(n) >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (Math.abs(n) >= 10_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toLocaleString()
}

export function fullMoney(sym: string, n: number): string {
  return `${sym}${n.toLocaleString()}`
}
