import type { CollectionEntry } from './types'
import { entryVariant, unitValue } from './pricing'
import { VARIANT_LABEL } from './types'
import { formatNumber } from './rarity'

const esc = (v: string | number) => {
  const s = String(v)
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const dec = (n: number | undefined) => (n === undefined ? '' : n.toFixed(2).replace('.', ','))

/** Semikolon-getrennt mit Dezimalkomma – öffnet direkt in deutschem Excel. */
export function toCsv(entries: CollectionEntry[]): string {
  const head = ['Name', 'Sprache', 'Set', 'Nummer', 'Seltenheit', 'Anzahl', 'Zustand', 'Variante', 'Einzelwert EUR', 'Gesamtwert EUR', 'Preisstand']
  const rows = entries.map((e) => {
    const u = unitValue(e)
    return [
      e.name, (e.lang ?? 'de').toUpperCase(), e.setName, formatNumber(e.localId, e.setTotal), e.rarity ?? '', e.qty, e.condition, VARIANT_LABEL[entryVariant(e)],
      dec(u), dec(u === undefined ? undefined : u * e.qty), e.priceUpdated?.slice(0, 10) ?? '',
    ].map(esc).join(';')
  })
  return '﻿' + [head.join(';'), ...rows].join('\r\n')
}
