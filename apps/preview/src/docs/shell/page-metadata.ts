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
  // Without it, a shared link shows the picture of the whole site.
  pictureName?: string
}

export function writeTabTitle(pageTitle: string) {
  return `${pageTitle} | ${en.productName}`
}

// The openGraph part is what WhatsApp, Slack and X show of a shared link. The
// build saves the pictures, see the folder build-steps.
export function writePageMetadata({
  pictureName = 'site',
  ...page
}: PageFacts) {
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

export function writeControlMetadata(
  controlName: string,
  path: CatalogueHref,
  description: string,
) {
  const metadata = writePageMetadata({
    title: writeSearchTitle(controlName, path),
    description: writeSearchDescription(description),
    path,
    pictureName: path.replace('/components/', ''),
  })

  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      types: { 'text/markdown': `${siteUrl}${path}.md` },
    },
  }
}
