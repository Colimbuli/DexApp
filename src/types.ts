export type Lang = 'de' | 'en'
export type LangChoice = Lang | 'both'

export const LANG_LABEL: Record<Lang, string> = { de: 'DE', en: 'EN' }

export type Condition = 'MT' | 'NM' | 'EX' | 'GD' | 'LP' | 'PL' | 'PO'

/** normal = ohne Glanz, holo = Bild glänzt (Holo-Rare), reverse = alles außer dem Bild glänzt */
export type Variant = 'normal' | 'holo' | 'reverse'
export const VARIANTS: Variant[] = ['normal', 'holo', 'reverse']
export const VARIANT_LABEL: Record<Variant, string> = { normal: 'Normal', holo: 'Holo', reverse: 'Reverse Holo' }

export interface CardPricing {
  /** Cardmarket-Trendpreis in EUR (Normalversion) */
  eur?: number
  /** Cardmarket-Trendpreis in EUR für die Reverse-Holo-Variante (TCGdex: trend-holo) */
  eurHolo?: number
  updated?: string
}

export interface CardInfo {
  id: string
  lang: Lang
  name: string
  localId: string
  setName?: string
  setTotal?: number
  image?: string
  rarity?: string
  setId?: string
  /** Pokémon, Trainer, Energie (Katalogsprache) */
  category?: string
  /** Basis, Phase 1, Phase 2 … */
  stage?: string
  types?: string[]
  /** laut Katalog existierende Varianten; undefined = unbekannt */
  variants?: Variant[]
  hp?: number
  illustrator?: string
  regulationMark?: string
  pricing: CardPricing
}

/** Kartendaten, die zusätzlich zur Sammlung gespeichert und gefiltert werden */
export interface CardDetails {
  setId?: string
  category?: string
  stage?: string
  types?: string[]
  hp?: number
  illustrator?: string
  regulationMark?: string
  year?: number
  /** Erscheinungsdatum des Sets (JJJJ-MM-TT) */
  releaseDate?: string
}

export interface Profile {
  id?: number
  name: string
  salt?: string
  pinHash?: string
}

export interface CollectionEntry extends CardDetails {
  id?: number
  profileId: number
  cardId: string
  lang: Lang
  name: string
  setName: string
  localId: string
  setTotal?: number
  /** Seltenheit laut Katalog; '' = unbekannt, undefined = noch nicht ermittelt */
  rarity?: string
  /** Version der ergänzten Kartendaten; fehlt/kleiner → im Hintergrund nachladen */
  infoV?: number
  image?: string
  qty: number
  condition: Condition
  variant: Variant
  /** veraltet (vor Varianten): true = mit Reverse-Preis bewertet */
  holo?: boolean
  /** Basispreis (Near Mint) zum Zeitpunkt der letzten Aktualisierung */
  basePrice?: number
  baseHoloPrice?: number
  priceUpdated?: string
  addedAt: string
}
