import type { LegalLink } from '@/legal/links'

export const countingLinks: readonly LegalLink[] = [
  { label: "PostHog's contract", href: 'https://posthog.com/dpa' },
  { label: "PostHog's privacy page", href: 'https://posthog.com/privacy' },
]

export const buyingLinks: readonly LegalLink[] = [
  {
    label: "Polar's privacy page",
    href: 'https://polar.sh/legal/privacy-policy',
  },
]

export const assistantLinks: readonly LegalLink[] = [
  {
    label: 'How long Anthropic keeps it',
    href: 'https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data',
  },
  {
    label: "Anthropic's privacy page",
    href: 'https://www.anthropic.com/legal/privacy',
  },
]

export const pageTotalsLinks: readonly LegalLink[] = [
  {
    label: 'How Cloudflare counts',
    href: 'https://developers.cloudflare.com/web-analytics/about/',
  },
]

export const hostingLinks: readonly LegalLink[] = [
  {
    label: "GitHub's privacy page",
    href: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  },
  {
    label: "Cloudflare's privacy page",
    href: 'https://www.cloudflare.com/privacypolicy/',
  },
]

export const pictureLinks: readonly LegalLink[] = [
  { label: "Unsplash's privacy page", href: 'https://unsplash.com/privacy' },
  {
    label: "Mozilla's privacy page",
    href: 'https://www.mozilla.org/en-US/privacy/websites/',
  },
]

export const rightsLinks: readonly LegalLink[] = [
  {
    label: 'Authorities in Europe',
    href: 'https://www.edpb.europa.eu/about-edpb/about-edpb/members_en',
  },
  {
    label: 'Authority in Israel',
    href: 'https://www.gov.il/en/departments/the_privacy_protection_authority',
  },
]
