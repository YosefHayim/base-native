import type { CatalogueHref } from '@/docs/catalogue/component-groups'
import {
  writeSearchDescription,
  writeSearchTitle,
} from '@/docs/catalogue/search-words'
import en from '@/en.json'
import { siteUrl } from './docs-urls'

interface PageFacts {
  title: string
  description: string
  // Without the address of the site, such as "/components/button".
  path: string
}

export function writeTabTitle(pageTitle: string) {
  return `${pageTitle} | ${en.productName}`
}

// The openGraph part is what WhatsApp, Slack and X show of a shared link. The
// build saves the pictures, see the folder build-steps.
function writeMetadata(page: PageFacts, pictureName: string) {
  return {
    title: writeTabTitle(page.title),
    description: page.description,
    alternates: { canonical: `${siteUrl}${page.path}` },
    openGraph: {
      type: 'website',
      siteName: en.productName,
      title: page.title,
      description: page.description,
      url: `${siteUrl}${page.path}`,
      images: {
        url: `${siteUrl}/pictures/${pictureName}.jpg`,
        width: 1200,
        height: 630,
        alt: page.title,
      },
    },
    twitter: { card: 'summary_large_image' },
  }
}

export function writePageMetadata(page: PageFacts) {
  return writeMetadata(page, 'site')
}

export function writeControlMetadata(
  controlName: string,
  path: CatalogueHref,
  description: string,
) {
  const pictureName = path.replace('/components/', '')
  const page = {
    title: writeSearchTitle(controlName, path),
    description: writeSearchDescription(description),
    path,
  }

  const metadata = writeMetadata(page, pictureName)

  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      types: { 'text/markdown': `${siteUrl}${path}.md` },
    },
  }
}
