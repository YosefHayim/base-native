import { describe, expect, it } from 'vitest'

import {
  countHitsByPage,
  type DocumentHit,
  type DocumentPage,
  keepWordsInPlace,
  layOutPages,
  limitPage,
  limitZoom,
  pickFirstHit,
  pickPagesToDraw,
  readOffset,
  readPlace,
  readShownPage,
  readTypedPage,
  stepHit,
  stepZoom,
} from './document-viewer-rules'

function createPages(count: number): DocumentPage[] {
  return Array.from({ length: count }, function createPage(_empty, position) {
    return { id: `page-${position + 1}`, width: 600, height: 800 }
  })
}

function createHit(id: string, pageNumber: number): DocumentHit {
  return {
    id,
    pageNumber,
    place: { across: 0.1, down: 0.5, width: 0.2, height: 0.02 },
  }
}

const tenPages = layOutPages({ pages: createPages(10), width: 300, zoom: 1 })
const hits = [createHit('one', 2), createHit('two', 2), createHit('three', 7)]

describe('document viewer', function describeViewer() {
  it('puts the pages under each other with the same gap', function checkLayout() {
    const [first, second] = tenPages.pages

    expect(first).toMatchObject({ top: 12, width: 300, height: 400 })
    expect(second?.top).toBe(12 + 400 + 12)
    expect(tenPages.height).toBe(12 + 10 * 412)
  })

  it('keeps a small page small beside a large one', function checkShapes() {
    const layout = layOutPages({
      pages: [
        { id: 'letter', width: 600, height: 800 },
        { id: 'plan', width: 1200, height: 800 },
      ],
      width: 300,
      zoom: 1,
    })

    expect(layout.pages[0]?.width).toBe(150)
    expect(layout.pages[1]?.width).toBe(300)
  })

  it('finds the same spot again at another zoom', function checkPlace() {
    const place = readPlace(tenPages, 1000)
    const larger = layOutPages({ pages: createPages(10), width: 300, zoom: 2 })
    const offset = readOffset(larger, place)

    expect(place.pageNumber).toBe(3)
    expect(readPlace(larger, offset)).toEqual(place)
  })

  it('stays at the very top while the window grows', function checkTop() {
    expect(readOffset(tenPages, readPlace(tenPages, 0))).toBe(0)
  })

  it('keeps the read words in the middle at another zoom, and back', function checkWords() {
    const larger = layOutPages({ pages: createPages(10), width: 300, zoom: 2 })
    const focus = { across: 164, down: 250 }
    const offset = { across: 0, down: 1000 }
    const zoomed = keepWordsInPlace({
      layout: tenPages,
      nextLayout: larger,
      offset,
      focus,
      windowWidth: 328,
    })

    expect(readPlace(larger, zoomed.down + focus.down)).toEqual(
      readPlace(tenPages, offset.down + focus.down),
    )
    // Half of the page stays left of the middle.
    expect(zoomed.across + focus.across).toBe(14 + 300)

    const zoomedBack = keepWordsInPlace({
      layout: larger,
      nextLayout: tenPages,
      offset: zoomed,
      focus,
      windowWidth: 328,
    })

    expect(zoomedBack.across).toBeCloseTo(offset.across)
    expect(zoomedBack.down).toBeCloseTo(offset.down)
  })

  it('counts the page in the middle of the window as the shown one', function checkShown() {
    expect(readShownPage(tenPages, { offset: 0, height: 500 })).toBe(1)
    expect(readShownPage(tenPages, { offset: 150, height: 500 })).toBe(1)
    expect(readShownPage(tenPages, { offset: 180, height: 500 })).toBe(2)
  })

  it('reaches the last page at the end, however short it is', function checkEnd() {
    const pages = [...createPages(2), { id: 'last', width: 600, height: 20 }]
    const layout = layOutPages({ pages, width: 300, zoom: 1 })
    const window = { offset: layout.height - 500, height: 500 }

    expect(readShownPage(layout, window)).toBe(3)
  })

  it('draws only a few pages of a long document', function checkDrawn() {
    const layout = layOutPages({
      pages: createPages(1000),
      width: 300,
      zoom: 1,
    })
    const { first, last } = pickPagesToDraw(layout, {
      offset: 206_000,
      height: 500,
    })

    expect(first).toBe(500)
    expect(last).toBe(502)
  })

  it('never goes past the largest and the smallest zoom', function checkZoom() {
    expect(limitZoom(9, 4)).toBe(4)
    expect(limitZoom(0.1, 4)).toBe(0.5)
  })

  it('steps from an uneven zoom to the next even one', function checkSteps() {
    expect(stepZoom(1.34, 'in')).toBe(1.5)
    expect(stepZoom(1.34, 'out')).toBe(1.25)
    expect(stepZoom(0.5, 'out')).toBe(0.5)
  })

  it('starts a search from the page somebody reads', function checkFirst() {
    expect(pickFirstHit(hits, 3)?.id).toBe('three')
    expect(pickFirstHit(hits, 9)?.id).toBe('one')
    expect(pickFirstHit([], 1)).toBeUndefined()
  })

  it('goes from the last hit to the first one, and back', function checkRound() {
    expect(stepHit(hits, 'three', 1)?.id).toBe('one')
    expect(stepHit(hits, 'one', -1)?.id).toBe('three')
    expect(stepHit(hits, 'gone', 1)?.id).toBe('one')
    expect(stepHit([], 'one', 1)).toBeUndefined()
  })

  it('knows how many hits a page has', function checkCounts() {
    const counts = countHitsByPage(hits)

    expect(counts.get(2)).toBe(2)
    expect(counts.get(3)).toBeUndefined()
  })

  it('opens at a page that exists', function checkLimit() {
    expect(limitPage(50, 12)).toBe(12)
    expect(limitPage(0, 12)).toBe(1)
    expect(limitPage(7, 12)).toBe(7)
    expect(limitPage(7, 0)).toBe(1)
  })

  it('leads a typed number to a page that exists', function checkTyped() {
    expect(readTypedPage('7', 24)).toBe(7)
    expect(readTypedPage('900', 24)).toBe(24)
    expect(readTypedPage('0', 24)).toBe(1)
    expect(readTypedPage('last', 24)).toBeNull()
  })
})
