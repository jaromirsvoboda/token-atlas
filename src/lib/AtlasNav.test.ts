import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import AtlasNav from './AtlasNav.svelte'

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', 'App.svelte')

/** Section ids in document order, parsed from App.svelte's <section id="…"> tags. */
function appSectionIds(): string[] {
  const src = readFileSync(APP, 'utf8')
  return [...src.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1])
}

describe('AtlasNav', () => {
  it('renders one link per App.svelte section, in the same order', () => {
    const ids = appSectionIds()
    expect(ids.length).toBeGreaterThan(0)
    const { getByTestId } = render(AtlasNav)
    for (const id of ids) {
      const link = getByTestId(`nav-${id}`)
      expect(link).toBeInTheDocument()
      expect(link.getAttribute('href')).toBe(`#${id}`)
    }
  })

  it('has no stale entries pointing at sections App.svelte lacks', () => {
    const ids = new Set(appSectionIds())
    const { container } = render(AtlasNav)
    const links = [...container.querySelectorAll('a[href^="#"]')]
    expect(links.length).toBe(ids.size)
    for (const link of links) {
      const target = link.getAttribute('href')!.slice(1)
      expect(ids.has(target), `nav links to #${target}, not a section in App.svelte`).toBe(true)
    }
  })

  it('numbers the entries to match the section headings', () => {
    // App's h2s are "N · Title"; the nav's visible numbers must agree.
    const src = readFileSync(APP, 'utf8')
    const headingNumbers = [...src.matchAll(/<h2[^>]*>(\d+)\s*·/g)].map((m) => parseInt(m[1], 10))
    const { container } = render(AtlasNav)
    const navNumbers = [...container.querySelectorAll('.num')].map((el) =>
      parseInt(el.textContent ?? '', 10),
    )
    expect(navNumbers).toEqual(headingNumbers)
  })

  it('repeats each section heading word for word', () => {
    const src = readFileSync(APP, 'utf8')
    const headingTitles = [...src.matchAll(/<h2[^>]*>\d+\s*·\s*([^<]+)<\/h2>/g)].map((m) => m[1].trim())
    const { container } = render(AtlasNav)
    const navTitles = [...container.querySelectorAll('.title')].map((el) => el.textContent?.trim())
    expect(navTitles).toEqual(headingTitles)
  })

  it('writes section headings in sentence case', () => {
    // House style (pass 11): only the first word is capitalised, as in every
    // widget sub-heading. Add a proper noun here if a heading ever needs one.
    const PROPER_NOUNS = new Set<string>()
    const src = readFileSync(APP, 'utf8')
    const titles = [...src.matchAll(/<h2[^>]*>\d+\s*·\s*([^<]+)<\/h2>/g)].map((m) => m[1].trim())
    expect(titles.length).toBe(10)
    for (const title of titles) {
      const later = title.split(/\s+/).slice(1).map((w) => w.replace(/[^\p{L}]/gu, ''))
      const capped = later.filter((w) => /^\p{Lu}/u.test(w) && !PROPER_NOUNS.has(w))
      expect(capped, `"${title}" capitalises ${capped.join(', ')}`).toEqual([])
    }
  })
})
