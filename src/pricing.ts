import type { CardPricing, CollectionEntry, Condition, Variant } from './types'

/**
 * Cardmarket-Trendpreise beziehen sich im Wesentlichen auf Near Mint.
 * Die Faktoren sind eine grobe Schätzung, keine Marktdaten.
 */
export const CONDITION_FACTOR: Record<Condition, number> = {
  MT: 1.1,
  NM: 1.0,
  EX: 0.85,
  GD: 0.7,
  LP: 0.55,
  PL: 0.4,
  PO: 0.25,
}

export const CONDITION_LABEL: Record<Condition, string> = {
  MT: 'Mint',
  NM: 'Near Mint',
  EX: 'Excellent',
  GD: 'Good',
  LP: 'Light Played',
  PL: 'Played',
  PO: 'Poor',
}

/**
 * Normal und Holo (Holo-Rare) → Normalpreis; Reverse Holo → Reverse-Preis.
 * Fehlt der passende Preis, wird der andere als Näherung genommen (siehe priceIsFallback).
 */
export function variantPrice(normal: number | undefined, reverse: number | undefined, v: Variant): number | undefined {
  return v === 'reverse' ? reverse ?? normal : normal ?? reverse
}

export function priceIsFallback(normal: number | undefined, reverse: number | undefined, v: Variant): boolean {
  const own = v === 'reverse' ? reverse : normal
  return own === undefined && variantPrice(normal, reverse, v) !== undefined
}

export function basePrice(p: CardPricing, v: Variant = 'normal'): number | undefined {
  return variantPrice(p.eur, p.eurHolo, v)
}

/** Variante eines (evtl. alten) Eintrags */
export const entryVariant = (e: Partial<Pick<CollectionEntry, 'variant' | 'holo'>>): Variant => e.variant ?? (e.holo ? 'reverse' : 'normal')

export function unitValue(e: Pick<CollectionEntry, 'basePrice' | 'baseHoloPrice' | 'condition'> & Partial<Pick<CollectionEntry, 'variant' | 'holo'>>): number | undefined {
  const base = variantPrice(e.basePrice, e.baseHoloPrice, entryVariant(e))
  if (base === undefined) return undefined
  return Math.round(base * CONDITION_FACTOR[e.condition] * 100) / 100
}

export function totalValue(entries: CollectionEntry[]): number {
  return entries.reduce((sum, e) => sum + (unitValue(e) ?? 0) * e.qty, 0)
}

export const fmtEur = (n: number | undefined) =>
  n === undefined ? '–' : n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
