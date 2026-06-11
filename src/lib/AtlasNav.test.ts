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
})
