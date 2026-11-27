import en from '../en.json'

export type CatalogueHref =
  | '/components/accordion'
  | '/components/alert'
  | '/components/alert-dialog'
  | '/components/aspect-ratio'
  | '/components/attachment'
  | '/components/avatar'
  | '/components/background-pattern'
  | '/components/badge'
  | '/components/badge-group'
  | '/components/brand-icon'
  | '/components/breadcrumb'
  | '/components/bubble'
  | '/components/button'
  | '/components/button-group'
  | '/components/calendar'
  | '/components/card'
  | '/components/carousel'
  | '/components/chart'
  | '/components/checkbox'
  | '/components/code-block'
  | '/components/collapsible'
  | '/components/combobox'
  | '/components/command'
  | '/components/context-menu'
  | '/components/credit-card'
  | '/components/dialog'
  | '/components/direction'
  | '/components/dot'
  | '/components/drawer'
  | '/components/dropdown-menu'
  | '/components/empty'
  | '/components/featured-icon'
  | '/components/field'
  | '/components/file-icon'
  | '/components/file-upload'
  | '/components/flag'
  | '/components/form'
  | '/components/hover-card'
  | '/components/icon'
  | '/components/input-group'
  | '/components/input-otp'
  | '/components/item'
  | '/components/kbd'
  | '/components/label'
  | '/components/marker'
  | '/components/menubar'
  | '/components/message'
  | '/components/message-scroller'
  | '/components/native-select'
  | '/components/navigation-menu'
  | '/components/pagination'
  | '/components/play-button'
  | '/components/popover'
  | '/components/progress'
  | '/components/questionnaire'
  | '/components/qr-code'
  | '/components/radio-group'
  | '/components/rating'
  | '/components/resizable'
  | '/components/scroll-area'
  | '/components/select'
  | '/components/separator'
  | '/components/sheet'
  | '/components/sidebar'
  | '/components/skeleton'
  | '/components/slider'
  | '/components/social-button'
  | '/components/sonner'
  | '/components/spinner'
  | '/components/switch'
  | '/components/table'
  | '/components/tabs'
  | '/components/tag'
  | '/components/text-field'
  | '/components/textarea'
  | '/components/toast'
  | '/components/toggle'
  | '/components/toggle-group'
  | '/components/tooltip'
  | '/components/trace'
  | '/components/video-player'
  | '/components/card-header'
  | '/components/image-picker'
  | '/components/activity-gauge'
  | '/components/filter-bar'
  | '/components/activity-feed'
  | '/components/header-navigation'
  | '/components/radar-chart'
  | '/components/section-footer'
  | '/components/metric'
  | '/components/inline-cta'
  | '/components/page-header'
  | '/components/progress-steps'
  | '/components/pie-chart'
  | '/components/section-header'
  | '/components/dashboard-01'
  | '/components/dashboard-02'
  | '/components/settings-02'
  | '/components/settings-01'
  | '/components/informational-01'
  | '/components/informational-02'
  | '/components/sign-up'
  | '/components/log-in'
  | '/components/verification'
  | '/components/email-template'
  | '/components/forgot-password'
  | '/components/tree-view'
  | '/components/gradient-picker'
  | '/components/not-found'
  | '/components/date-picker'
  | '/components/color-picker'
  | '/components/illustrations'
  | '/components/mobile-app-store-buttons'
  | '/components/text-editors'
  | '/components/utility-buttons'
  | '/components/marketing-banners'
  | '/components/marketing-blog-sections'
  | '/components/marketing-careers-sections'
  | '/components/marketing-contact-sections'
  | '/components/marketing-content-rich-text-sections'
  | '/components/marketing-cta-sections'
  | '/components/marketing-faq-sections'
  | '/components/marketing-features-sections'
  | '/components/marketing-footers'
  | '/components/marketing-header-navigations'
  | '/components/marketing-hero-headers'
  | '/components/marketing-header-sections'
  | '/components/marketing-metrics-sections'
  | '/components/marketing-newsletter-ctas'
  | '/components/marketing-pricing-sections'
  | '/components/marketing-social-proof-sections'
  | '/components/marketing-team-sections'
  | '/components/marketing-testimonial-sections'
  | '/components/marketing-about-pages'
  | '/components/marketing-blog-post-pages'
  | '/components/marketing-blog-listing-pages'
  | '/components/marketing-contact-pages'
  | '/components/marketing-faq-pages'
  | '/components/marketing-landing-pages'
  | '/components/marketing-legal-pages'
  | '/components/marketing-pricing-pages'
  | '/components/marketing-team-pages'
  | '/components/marketing-error-pages'

export interface CatalogueComingEntry {
  kind: 'coming'
  name: string
  line: string
}

export type CatalogueGroup = 'component' | 'screen'

const COMPONENT_GROUP = 'component'

export interface CatalogueLiveEntry {
  kind: 'live'
  name: string
  line: string
  href: CatalogueHref
  group: CatalogueGroup
}

export type CatalogueEntry = CatalogueComingEntry | CatalogueLiveEntry

function createLiveCard(name: string, href: CatalogueHref): CatalogueLiveEntry {
  return {
    kind: 'live',
    name,
    line: en.catalogueReadyLine,
    href,
    group: COMPONENT_GROUP,
  }
}

function createScreenCard(
  name: string,
  href: CatalogueHref,
): CatalogueLiveEntry {
  return {
    kind: 'live',
    name,
    line: en.catalogueReadyLine,
    href,
    group: 'screen',
  }
}

export function pickEntriesInGroup(
  entries: readonly CatalogueEntry[],
  group: CatalogueGroup,
): CatalogueLiveEntry[] {
  function isInGroup(entry: CatalogueEntry): entry is CatalogueLiveEntry {
    const isNotLive = entry.kind != 'live'

    if (isNotLive) {
      return false
    }

    const isChosenGroup = entry.group == group

    return isChosenGroup
  }

  return entries.filter(isInGroup)
}

export const catalogueEntries: CatalogueEntry[] = [
  createLiveCard('Accordion', '/components/accordion'),
  createLiveCard('Alert', '/components/alert'),
  createLiveCard('Alert dialog', '/components/alert-dialog'),
  createLiveCard('Aspect ratio', '/components/aspect-ratio'),
  createLiveCard('Attachment', '/components/attachment'),
  createLiveCard('Avatar', '/components/avatar'),
  createLiveCard('Background pattern', '/components/background-pattern'),
  createLiveCard('Badge', '/components/badge'),
  createLiveCard('Badge group', '/components/badge-group'),
  createLiveCard('Brand icon', '/components/brand-icon'),
  createLiveCard('Breadcrumb', '/components/breadcrumb'),
  createLiveCard('Bubble', '/components/bubble'),
  {
    kind: 'live',
    name: 'Button',
    line: en.buttonCatalogueLine,
    href: '/components/button',
    group: COMPONENT_GROUP,
  },
  createLiveCard('Button group', '/components/button-group'),
  createLiveCard('Calendar', '/components/calendar'),
  createLiveCard('Card', '/components/card'),
  createLiveCard('Carousel', '/components/carousel'),
  createLiveCard('Chart', '/components/chart'),
  createLiveCard('Checkbox', '/components/checkbox'),
  createLiveCard('Code block', '/components/code-block'),
  createLiveCard('Collapsible', '/components/collapsible'),
  createLiveCard('Combobox', '/components/combobox'),
  createLiveCard('Command', '/components/command'),
  createLiveCard('Context menu', '/components/context-menu'),
  createLiveCard('Credit card', '/components/credit-card'),
  {
    kind: 'live',
    name: 'Dialog',
    line: en.dialogCatalogueLine,
    href: '/components/dialog',
    group: COMPONENT_GROUP,
  },
  createLiveCard('Direction', '/components/direction'),
  createLiveCard('Dot', '/components/dot'),
  createLiveCard('Drawer', '/components/drawer'),
  createLiveCard('Dropdown menu', '/components/dropdown-menu'),
  createLiveCard('Empty', '/components/empty'),
  createLiveCard('Featured icon', '/components/featured-icon'),
  createLiveCard('Field', '/components/field'),
  createLiveCard('File icon', '/components/file-icon'),
  createLiveCard('File upload', '/components/file-upload'),
  createLiveCard('Flag', '/components/flag'),
  createLiveCard('Form', '/components/form'),
  createLiveCard('Hover card', '/components/hover-card'),
  createLiveCard('Icon', '/components/icon'),
  createLiveCard('Input group', '/components/input-group'),
  createLiveCard('Input otp', '/components/input-otp'),
  createLiveCard('Item', '/components/item'),
  createLiveCard('Kbd', '/components/kbd'),
  createLiveCard('Label', '/components/label'),
  createLiveCard('Marker', '/components/marker'),
  createLiveCard('Menubar', '/components/menubar'),
  createLiveCard('Message', '/components/message'),
  createLiveCard('Message scroller', '/components/message-scroller'),
  createLiveCard('Native select', '/components/native-select'),
  createLiveCard('Navigation menu', '/components/navigation-menu'),
  createLiveCard('Pagination', '/components/pagination'),
  createLiveCard('Play button', '/components/play-button'),
  createLiveCard('Popover', '/components/popover'),
  createLiveCard('Progress', '/components/progress'),
  createLiveCard('Questionnaire', '/components/questionnaire'),
  createLiveCard('QR code', '/components/qr-code'),
  createLiveCard('Radio group', '/components/radio-group'),
  createLiveCard('Rating', '/components/rating'),
  createLiveCard('Resizable', '/components/resizable'),
  createLiveCard('Scroll area', '/components/scroll-area'),
  createLiveCard('Select', '/components/select'),
  createLiveCard('Separator', '/components/separator'),
  createLiveCard('Sheet', '/components/sheet'),
  createLiveCard('Sidebar', '/components/sidebar'),
  {
    kind: 'live',
    name: 'Skeleton',
    line: en.skeletonCatalogueLine,
    href: '/components/skeleton',
    group: COMPONENT_GROUP,
  },
  createLiveCard('Slider', '/components/slider'),
  createLiveCard('Social button', '/components/social-button'),
  createLiveCard('Sonner', '/components/sonner'),
  createLiveCard('Spinner', '/components/spinner'),
  {
    kind: 'live',
    name: 'Switch',
    line: en.switchCatalogueLine,
    href: '/components/switch',
    group: COMPONENT_GROUP,
  },
  createLiveCard('Table', '/components/table'),
  createLiveCard('Tabs', '/components/tabs'),
  createLiveCard('Tag', '/components/tag'),
  {
    kind: 'live',
    name: 'Text field',
    line: en.textFieldCatalogueLine,
    href: '/components/text-field',
    group: COMPONENT_GROUP,
  },
  createLiveCard('Textarea', '/components/textarea'),
  createLiveCard('Toast', '/components/toast'),
  createLiveCard('Toggle', '/components/toggle'),
  createLiveCard('Toggle group', '/components/toggle-group'),
  createLiveCard('Tooltip', '/components/tooltip'),
  createLiveCard('Trace', '/components/trace'),
  createLiveCard('Video player', '/components/video-player'),
  createLiveCard('Card header', '/components/card-header'),
  createLiveCard('Image picker', '/components/image-picker'),
  createLiveCard('Activity gauge', '/components/activity-gauge'),
  createLiveCard('Filter bar', '/components/filter-bar'),
  createLiveCard('Activity feed', '/components/activity-feed'),
  createLiveCard('Header navigation', '/components/header-navigation'),
  createLiveCard('Radar chart', '/components/radar-chart'),
  createLiveCard('Section footer', '/components/section-footer'),
  createLiveCard('Metric', '/components/metric'),
  createLiveCard('Inline call to action', '/components/inline-cta'),
  createLiveCard('Page header', '/components/page-header'),
  createLiveCard('Progress steps', '/components/progress-steps'),
  createLiveCard('Pie chart', '/components/pie-chart'),
  createLiveCard('Section header', '/components/section-header'),
  createLiveCard('Tree view', '/components/tree-view'),
  createLiveCard('Gradient picker', '/components/gradient-picker'),
  createLiveCard('Date picker', '/components/date-picker'),
  createLiveCard('Color picker', '/components/color-picker'),
  createScreenCard('Sign-in layouts', '/components/log-in'),
  createScreenCard('New desk', '/components/sign-up'),
  createScreenCard('Email code', '/components/verification'),
  createScreenCard('Password reset', '/components/forgot-password'),
  createScreenCard('Morning desk', '/components/dashboard-01'),
  createScreenCard('Header reports', '/components/dashboard-02'),
  createScreenCard('Desk settings', '/components/settings-01'),
  createScreenCard('Account settings', '/components/settings-02'),
  createScreenCard('Sidebar ledger', '/components/informational-01'),
  createScreenCard('Header pages', '/components/informational-02'),
  createScreenCard('Missing page', '/components/not-found'),
  createScreenCard('Message plates', '/components/email-template'),
  createLiveCard('Illustrations', '/components/illustrations'),
  createLiveCard('App store buttons', '/components/mobile-app-store-buttons'),
  createLiveCard('Text editors', '/components/text-editors'),
  createLiveCard('Utility buttons', '/components/utility-buttons'),
  createLiveCard('Marketing banners', '/components/marketing-banners'),
  createLiveCard(
    'Marketing blog sections',
    '/components/marketing-blog-sections',
  ),
  createLiveCard('Careers sections', '/components/marketing-careers-sections'),
  createLiveCard('Contact sections', '/components/marketing-contact-sections'),
  createLiveCard(
    'Rich-text sections',
    '/components/marketing-content-rich-text-sections',
  ),
  createLiveCard('CTA sections', '/components/marketing-cta-sections'),
  createLiveCard('FAQ sections', '/components/marketing-faq-sections'),
  createLiveCard(
    'Features sections',
    '/components/marketing-features-sections',
  ),
  createLiveCard('Marketing footers', '/components/marketing-footers'),
  createLiveCard(
    'Marketing header menus',
    '/components/marketing-header-navigations',
  ),
  createLiveCard('Hero headers', '/components/marketing-hero-headers'),
  createLiveCard('Header sections', '/components/marketing-header-sections'),
  createLiveCard('Marketing metrics', '/components/marketing-metrics-sections'),
  createLiveCard('Newsletter CTAs', '/components/marketing-newsletter-ctas'),
  createLiveCard('Pricing sections', '/components/marketing-pricing-sections'),
  createLiveCard('Social proof', '/components/marketing-social-proof-sections'),
  createLiveCard('Team sections', '/components/marketing-team-sections'),
  createLiveCard('Testimonials', '/components/marketing-testimonial-sections'),
  createScreenCard('About pages', '/components/marketing-about-pages'),
  createScreenCard('Blog post pages', '/components/marketing-blog-post-pages'),
  createScreenCard(
    'Blog listing pages',
    '/components/marketing-blog-listing-pages',
  ),
  createScreenCard('Contact pages', '/components/marketing-contact-pages'),
  createScreenCard('FAQ pages', '/components/marketing-faq-pages'),
  createScreenCard('Landing pages', '/components/marketing-landing-pages'),
  createScreenCard('Legal pages', '/components/marketing-legal-pages'),
  createScreenCard('Pricing pages', '/components/marketing-pricing-pages'),
  createScreenCard('Team pages', '/components/marketing-team-pages'),
  createScreenCard(
    'Marketing error pages',
    '/components/marketing-error-pages',
  ),
]
