import { MarketingNewsletterCta } from 'base-native/marketing-newsletter-ctas'

import copy from '@/copy/marketing-newsletter-ctas.json'

import { createPlayground } from '../playground-section/playground'

const controlRows = copy.api.filter(function isAProp(row) {
  return row.name.includes('.') == false
})

export const marketingNewsletterCtasPlayground = createPlayground({
  control: MarketingNewsletterCta,
  apiRows: controlRows,
  importsByPath: {
    'base-native/marketing-newsletter-ctas': { MarketingNewsletterCta },
  },
  start: (
    <MarketingNewsletterCta
      layout="simpleCentered"
      words={copy.playgroundWords}
    />
  ),
  isWide: true,
})
