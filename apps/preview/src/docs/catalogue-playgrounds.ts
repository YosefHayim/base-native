import type { CatalogueHref } from './catalogue'
import type { Playground } from './playground-section/playground'
import { buttonPlayground } from './playgrounds/button'
import { chartPlayground } from './playgrounds/chart'
import { dialogPlayground } from './playgrounds/dialog'
import { marketingCtaSectionsPlayground } from './playgrounds/marketing-cta-sections'
import { switchPlayground } from './playgrounds/switch'

// Drop Partial once every control has a playground: a missing one won't compile.
type CataloguePlaygrounds = Readonly<Partial<Record<CatalogueHref, Playground>>>

export const cataloguePlaygrounds: CataloguePlaygrounds = {
  '/components/button': buttonPlayground,
  '/components/chart': chartPlayground,
  '/components/dialog': dialogPlayground,
  '/components/marketing-cta-sections': marketingCtaSectionsPlayground,
  '/components/switch': switchPlayground,
}
