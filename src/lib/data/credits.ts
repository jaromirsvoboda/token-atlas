// Single source of truth for shipped imagery provenance. Every image under
// /public/imagery/ has an entry here with the verbatim license text from the
// source page, the date of the license check, and a courtesy attribution line
// (used by Plate.svelte and rendered in full by Credits.svelte at the page
// foot). Verbatim quotes are mandatory per the editorial standard
// (research/editorial/README.md); paraphrasing license language is exactly
// the failure mode that strips a project of its rights chain.

export interface ImageCredit {
  /** Path-from-root used in <img src="…">. */
  src: string
  /** Original work: creator, title, year. */
  work: string
  /** Source-institution / repository the file was obtained from. */
  source: string
  /** URL of the source page where the license was checked. */
  sourceUrl: string
  /** License identifier (CC0, PD-old, CC-BY, etc.). */
  license: string
  /** VERBATIM quote from the source page's license declaration. */
  licenseQuote: string
  /** YYYY-MM-DD the license text was fetched. */
  licenseVerified: string
  /** One-line courtesy attribution (also fed to Plate's credit prop). */
  courtesy: string
}

export const IMAGE_CREDITS: readonly ImageCredit[] = [
  {
    src: '/imagery/compass-rose-1607.svg',
    work: 'Compass rose, redrawn after John Norden (1607)',
    source: 'Wikimedia Commons (user: Lordoftheloch, 2010)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Compass_rose_1607.svg',
    license: 'CC0 1.0',
    licenseQuote:
      'This file is made available under the Creative Commons CC0 1.0 Universal Public Domain Dedication. The person who associated a work with this deed has dedicated the work to the public domain by waiving all of their rights to the work worldwide under copyright law.',
    licenseVerified: '2026-05-24',
    courtesy: 'Compass rose after Norden (1607). CC0 via Wikimedia Commons.',
  },
  {
    src: '/imagery/amman-buchdrucker.webp',
    work: 'Jost Amman, Der Buchdrucker, from Das Ständebuch (1568)',
    source: 'Wikimedia Commons',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Buchdrucker-1568.png',
    license: 'PD-old (life + 100)',
    licenseQuote:
      'This work is in the public domain in its country of origin and other countries and areas where the copyright term is the author’s life plus 100 years or fewer. This file has been identified as being free of known restrictions under copyright law, including all related and neighboring rights.',
    licenseVerified: '2026-05-24',
    courtesy:
      'Jost Amman, Der Buchdrucker (1568), from Das Ständebuch. Public domain.',
  },
  {
    src: '/imagery/lenox-dragons.webp',
    work: 'Hunt-Lenox Globe, “HC SVNT DRACONES” detail (c. 1510)',
    source:
      'Rare Book Division, The New York Public Library (NYPL Digital Collections)',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Lenox_Globe_Dragons.png',
    license: 'CC0 1.0',
    licenseQuote:
      'This file is made available under the Creative Commons CC0 1.0 Universal Public Domain Dedication. The person who associated a work with this deed has dedicated the work to the public domain by waiving all of their rights to the work worldwide under copyright law, including all related and neighboring rights, to the extent allowed by law. You can copy, modify, distribute and perform the work, even for commercial purposes, all without asking permission.',
    licenseVerified: '2026-05-24',
    courtesy:
      'Detail from the Hunt-Lenox Globe (c. 1510), Rare Book Division, The New York Public Library. CC0.',
  },
  {
    src: '/imagery/carta-marina-serpent.jpeg',
    work: 'Sea-serpent detail from Olaus Magnus, Carta Marina (Venice, 1539)',
    source: 'Wikimedia Commons',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Carta_Marina_(sea_serpent).jpeg',
    license: 'PD-old (life + 100)',
    licenseQuote:
      'This work is in the public domain in its country of origin and other countries and areas where the copyright term is the author’s life plus 100 years or fewer. This file has been identified as being free of known restrictions under copyright law, including all related and neighboring rights.',
    licenseVerified: '2026-05-24',
    courtesy:
      'Sea-serpent detail from Olaus Magnus, Carta Marina (1539). Public domain.',
  },
]
