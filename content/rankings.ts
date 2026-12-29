/**
 * Google-Platzierungen für die wichtigsten Suchbegriffe, von Hand auf google.ch geprüft
 * (ohne Anmeldung, Standort Biel). Die tägliche SEO-Routine trägt neue Prüfungen oben ein.
 * maps = Platz in der Karte (Local Pack), organic = Platz in den normalen Treffern, null = nicht gefunden.
 * Ist die Search Console verbunden, zeigt der Admin zusätzlich die Durchschnittsposition von Google selbst.
 */

export type RankingCheck = {
  /** JJJJ-MM-TT */
  date: string;
  results: Record<string, { maps?: number | null; organic?: number | null }>;
  note?: string;
};

/** Die wichtigsten Suchbegriffe, in dieser Reihenfolge im Admin */
export const keywords = [
  "coiffeur biel",
  "biel coiffeur",
  "herrencoiffeur biel",
  "barbier biel",
  "barbershop biel",
  "coiffeur bienne",
  "coiffeur homme bienne",
  "coiffeur ohne termin biel",
  "fade biel",
  "gyan hair salon",
];

/** Neueste Prüfung zuerst */
export const rankingChecks: RankingCheck[] = [
  {
    date: "2026-12-29",
    results: {
      "coiffeur biel": { maps: 3, organic: null },
      "herrencoiffeur biel": { maps: 3, organic: 7 },
      "barbier biel": { maps: null, organic: 6 },
      "coiffeur homme bienne": { maps: null, organic: null },
    },
    note: "Geprüft in Ferhats Chrome. Karte «coiffeur biel»: Alep Salon und Vin Coiffeur vor GYAN. «barber biel»: nicht auf Seite 1, Karte meli selmani, Maz barber, Star Barbershop",
  },
  {
    date: "2026-12-23",
    results: {
      "coiffeur biel": { maps: 3, organic: null },
      "barbershop biel": { maps: null, organic: 6 },
      "coiffeur bienne": { maps: 2, organic: null },
      "coiffeur homme bienne": { maps: null, organic: null },
    },
    note: "Geprüft in Ferhats Chrome. Karte «coiffeur biel»: Alep Salon (673) und Vin Coiffeur (401) vor GYAN (336)",
  },
  {
    date: "2026-12-16",
    results: {
      "coiffeur biel": { maps: 3, organic: null },
      "biel coiffeur": { maps: 3, organic: null },
      "herrencoiffeur biel": { maps: 3, organic: 2 },
      "barbier biel": { maps: null, organic: 4 },
      "barbershop biel": { maps: null, organic: 8 },
      "coiffeur bienne": { maps: 2, organic: null },
      "coiffeur homme bienne": { maps: null, organic: null },
      "coiffeur ohne termin biel": { maps: null, organic: 1 },
      "fade biel": { maps: null, organic: 1 },
    },
    note: "Geprüft in Ferhats Chrome. Karte «coiffeur biel»: Alep Salon 5,0 (667) und Vin Coiffeur 4,9 (401) vor GYAN 4,9 (334)",
  },
  {
    date: "2026-11-26",
    results: {
      "coiffeur biel": { maps: 1, organic: null },
      "biel coiffeur": { maps: 3, organic: null },
      "barbier biel": { maps: null, organic: 9 },
    },
    note: "Geprüft in Ferhats Chrome (angemeldet). Search Console bis 24.11.: 485 Klicks, 6000 Impressionen, Ø Position 4,7",
  },
  {
    date: "2026-11-25",
    results: {
      "coiffeur biel": { maps: 1 },
      "biel coiffeur": { maps: 3, organic: null },
      "herrencoiffeur biel": { maps: 3, organic: 1 },
      "barbier biel": { maps: null, organic: 5 },
      "coiffeur homme bienne": { maps: null, organic: 3 },
    },
    note: "Geprüft in Ferhats Chrome (angemeldet). Search Console (28 Tage): «coiffeur biel» Ø Position 1,7 · 24 Klicks · 349 Impressionen",
  },
];
