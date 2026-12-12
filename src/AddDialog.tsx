import { useEffect, useRef, useState } from 'react'
import { VARIANT_LABEL, VARIANTS, type CardInfo, type Condition, type Variant } from './types'
import { CONDITION_LABEL, fmtEur, priceIsFallback, unitValue, variantPrice } from './pricing'
import { addToCollection } from './db'
import { LangBadge } from './LangSelect'
import { RarityBadge } from './Rarity'
import { formatNumber } from './rarity'
import { openImage } from './ImageViewer'

export function AddDialog({ card, profileId, onClose, onAdded }: { card?: CardInfo; profileId: number; onClose: () => void; onAdded: (msg: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [qty, setQty] = useState(1)
  const [condition, setCondition] = useState<Condition>('NM')
  const [variant, setVariant] = useState<Variant>('normal')
  const [showAll, setShowAll] = useState(false)
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (card && !d.open) { setQty(1); setCondition('NM'); setVariant(defaultVariant(card)); setShowAll(false); setErr(''); setSaving(false); d.showModal() }
    if (!card && d.open) d.close()
  }, [card])

  if (!card) return <dialog ref={ref} onClose={onClose} />
  const { eur, eurHolo } = card.pricing
  const preview = unitValue({ basePrice: eur, baseHoloPrice: eurHolo, variant, condition })
  const known = card.variants
  const options = !known || showAll ? VARIANTS : VARIANTS.filter((v) => known.includes(v) || v === variant)

  async function save() {
    if (!card) return
    setSaving(true); setErr('')
    try {
      await addToCollection(profileId, card, { qty, condition, variant })
      onAdded(`${qty > 1 ? qty + '× ' : ''}${card.name} zur Sammlung hinzugefügt`)
      onClose()
    } catch (e) {
      const name = (e as Error).name
      setErr(
        name === 'DatabaseClosedError'
          ? 'Speichern fehlgeschlagen: Die App wurde in einem anderen Tab aktualisiert. Bitte Seite neu laden.'
          : `Speichern fehlgeschlagen: ${(e as Error).message || name}`,
      )
      setSaving(false)
    }
  }

  return (
    <dialog ref={ref} onClose={onClose}>
      <div className="item">
        {card.image && <img src={card.image} alt="" onClick={() => openImage(card.image)} />}
        <div className="grow">
          <strong>{card.name}</strong><LangBadge lang={card.lang} />
          <div className="muted">{card.setName} · {formatNumber(card.localId, card.setTotal)}<RarityBadge rarity={card.rarity} /></div>
          <div className="muted">{card.rarity}</div>
        </div>
      </div>
      <label>Zustand</label>
      <select value={condition} onChange={(e) => setCondition(e.target.value as Condition)}>
        {(Object.keys(CONDITION_LABEL) as Condition[]).map((c) => <option key={c} value={c}>{c} – {CONDITION_LABEL[c]}</option>)}
      </select>
      <label>Variante</label>
      <div className="seg">
        {options.map((v) => (
          <button key={v} type="button" className={v === variant ? 'on' : ''} onClick={() => setVariant(v)}>{VARIANT_LABEL[v]}</button>
        ))}
      </div>
      {known && !showAll && options.length < VARIANTS.length && (
        <button type="button" className="link" onClick={() => setShowAll(true)}>andere Variante</button>
      )}
      <label>Anzahl</label>
      <input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Math.floor(+e.target.value) || 1))} />
      <p>
        Geschätzter Wert: <span className="price">{fmtEur(preview)}</span>
        {variantPrice(eur, eurHolo, variant) === undefined && <span className="muted"> (kein Marktpreis verfügbar)</span>}
        {priceIsFallback(eur, eurHolo, variant) && <span className="muted"> (kein eigener Preis für {VARIANT_LABEL[variant]} – Näherung)</span>}
      </p>
      <div className="row">
        <button onClick={onClose}>Abbrechen</button>
        <button className="primary" disabled={saving} onClick={save}>
          {saving ? 'Speichere …' : 'Hinzufügen'}
        </button>
      </div>
      {err && <p className="err">{err}</p>}
    </dialog>
  )
}

/** Vorauswahl: Normal, wenn es die Karte so gibt; sonst die erste bekannte Variante (z. B. nur Holo) */
export function defaultVariant(card: Pick<CardInfo, 'variants'>): Variant {
  const v = card.variants
  if (!v || v.includes('normal')) return 'normal'
  return v[0]
}
