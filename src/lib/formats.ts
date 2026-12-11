// §8 "the same table, six ways": one 20-row table serialised six ways. Ported
// verbatim from research/editorial/format-measure-2026-12-11/measure.mjs.
const names = ['Anna Novak', 'Ben Carter', 'Chloe Dubois', 'Dmitri Ivanov', 'Elena Rossi', 'Farid Haddad', 'Grace Kim', 'Hugo Meyer', 'Ines Costa', 'Jonas Berg', 'Kira Tanaka', 'Liam Walsh', 'Mia Svensson', 'Noah Fischer', 'Olga Petrova', 'Pavel Dvorak', 'Quinn Murphy', 'Rosa Lopez', 'Sam Okafor', 'Tara Singh']
const depts = ['Engineering', 'Sales', 'Support', 'Finance']
const rows = names.map((n, i) => ({
  id: 1001 + i,
  name: n,
  email: n.toLowerCase().replace(' ', '.') + '@example.com',
  department: depts[i % 4],
  salary: 52000 + i * 1873,
  active: i % 5 !== 0,
  joined: `2023-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + ((i * 7) % 28)).padStart(2, '0')}`,
}))
type Row = Record<string, string | number | boolean>
const data: Row[] = rows
const keys = Object.keys(rows[0])

const J = JSON.stringify(rows, null, 2)
const Jc = JSON.stringify(rows)
const Y = data.map((r) => '- ' + keys.map((k, j) => (j ? '  ' : '') + k + ': ' + r[k]).join('\n')).join('\n')
const C = [keys.join(','), ...data.map((r) => keys.map((k) => r[k]).join(','))].join('\n')
const MD = ['| ' + keys.join(' | ') + ' |', '|' + keys.map(() => '---').join('|') + '|', ...data.map((r) => '| ' + keys.map((k) => r[k]).join(' | ') + ' |')].join('\n')
const X =
  '<employees>\n' +
  data.map((r) => '  <employee>\n' + keys.map((k) => `    <${k}>${r[k]}</${k}>`).join('\n') + '\n  </employee>').join('\n') +
  '\n</employees>'

export type FormatId = 'csv' | 'markdown' | 'json' | 'yaml' | 'pretty' | 'xml'

export const FORMAT_SAMPLES: { id: FormatId; label: string; text: string }[] = [
  { id: 'csv', label: 'CSV', text: C },
  { id: 'markdown', label: 'Markdown table', text: MD },
  { id: 'json', label: 'Compact JSON', text: Jc },
  { id: 'yaml', label: 'YAML', text: Y },
  { id: 'pretty', label: 'Pretty JSON', text: J },
  { id: 'xml', label: 'XML', text: X },
]

// Measured offline with o200k (research/editorial/format-measure-2026-12-11/
// count.mjs): the saved HTML against its visible text, script and style removed.
export const HTML_PAGE = {
  title: 'Wikipedia, “Large language model”',
  revision: 1390750740,
  url: 'https://en.wikipedia.org/w/index.php?title=Large_language_model&oldid=1390750740',
  fetched: '2026-12-11',
  htmlTokens: 363302,
  textTokens: 30494,
}
