// Parallel multilingual passage for §5 (the "tokenization tax").
//
// Source: Universal Declaration of Human Rights, Article 1 (body paragraph).
// Provenance: official OHCHR / United Nations translations, retrieved via the
// Unicode Consortium "UDHR in Unicode" project (github.com/eric-muller/udhr).
// The UN permits free reproduction of UDHR text provided it is unaltered and
// the UN is credited; these strings are verbatim and must not be edited. The
// data carries its own provenance; the surrounding code stays MIT.
// See research/week0/demo-data.md.

export interface UdhrLanguage {
  /** BCP-47-ish code used as a stable key. */
  code: string
  name: string
  script: string
  /** The Article-1 body paragraph, verbatim. Title lines are excluded so the
   *  comparison is apples-to-apples. */
  text: string
}

export const UDHR_SOURCE = 'Universal Declaration of Human Rights, Article 1'
export const UDHR_PROVENANCE =
  'Official OHCHR / United Nations translations, via the Unicode Consortium “UDHR in Unicode” project (github.com/eric-muller/udhr).'

// English first — it is the baseline every ratio is measured against.
export const UDHR_ARTICLE1: readonly UdhrLanguage[] = [
  {
    code: 'en',
    name: 'English',
    script: 'Latin',
    text: 'All human beings are born free and equal in dignity and rights. They are endowed with reason and conscience and should act towards one another in a spirit of brotherhood.',
  },
  {
    code: 'ko',
    name: 'Korean',
    script: 'Hangul',
    text: '모든 인간은 태어날 때부터 자유로우며 그 존엄과 권리에 있어 동등하다. 인간은 천부적으로 이성과 양심을 부여받았으며 서로 형제애의 정신으로 행동하여야 한다.',
  },
  {
    code: 'zh-Hans',
    name: 'Chinese (Simplified)',
    script: 'Han',
    text: '人人生而自由,在尊严和权利上一律平等。他们赋有理性和良心,并应以兄弟关系的精神相对待。',
  },
  {
    code: 'ar',
    name: 'Arabic',
    script: 'Arabic',
    text: 'يولد جميع الناس أحرارًا متساوين في الكرامة والحقوق. وقد وهبوا عقلاً وضميرًا وعليهم أن يعامل بعضهم بعضًا بروح الإخاء.',
  },
  {
    code: 'ru',
    name: 'Russian',
    script: 'Cyrillic',
    text: 'Все люди рождаются свободными и равными в своем достоинстве и правах. Они наделены разумом и совестью и должны поступать в отношении друг друга в духе братства.',
  },
  {
    code: 'uk',
    name: 'Ukrainian',
    script: 'Cyrillic',
    text: 'Всі люди народжуються вільними і рівними у своїй гідності та правах. Вони наділені розумом і совістю і повинні діяти у відношенні один до одного в дусі братерства.',
  },
  {
    code: 'ja',
    name: 'Japanese',
    script: 'Kana+Han',
    text: 'すべての人間は、生まれながらにして自由であり、かつ、尊厳と権利とについて平等である。人間は、理性と良心とを授けられており、互いに同胞の精神をもって行動しなければならない。',
  },
]
