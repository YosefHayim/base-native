import { siteUrl } from '@/docs/shell/docs-urls'
import en from '@/en.json'

// The two kinds that Google shows and that are true here: the name of the site,
// and the way to a page. It shows software only with ratings, which we don't
// have. https://developers.google.com/search/docs/appearance/structured-data/search-gallery
export function HomeStructuredData() {
  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: en.productName,
    url: `${siteUrl}/`,
  }

  return <script type="application/ld+json">{JSON.stringify(website)}</script>
}

interface ComponentStructuredDataProps {
  title: string
  // Without the address of the site, such as "/components/button".
  path: string
}

export function ComponentStructuredData({
  title,
  path,
}: ComponentStructuredDataProps) {
  const wayToPage = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: en.componentsTitle,
        item: `${siteUrl}/components`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: title,
        item: `${siteUrl}${path}`,
      },
    ],
  }

  return <script type="application/ld+json">{JSON.stringify(wayToPage)}</script>
}
