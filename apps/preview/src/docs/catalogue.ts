import en from '../en.json'

export type CatalogueHref =
  | '/components/button'
  | '/components/text-field'
  | '/components/switch'
  | '/components/dialog'
  | '/components/skeleton'

export interface CatalogueComingEntry {
  kind: 'coming'
  name: string
  line: string
}

export interface CatalogueLiveEntry {
  kind: 'live'
  name: string
  line: string
  href: CatalogueHref
}

export type CatalogueEntry = CatalogueComingEntry | CatalogueLiveEntry

function createComingCard(name: string): CatalogueComingEntry {
  return {
    kind: 'coming',
    name,
    line: en.catalogueComingLine,
  }
}

export const catalogueEntries: CatalogueEntry[] = [
  createComingCard('Accordion'),
  createComingCard('Alert'),
  createComingCard('Alert dialog'),
  createComingCard('Aspect ratio'),
  createComingCard('Attachment'),
  createComingCard('Avatar'),
  createComingCard('Badge'),
  createComingCard('Breadcrumb'),
  createComingCard('Bubble'),
  {
    kind: 'live',
    name: 'Button',
    line: en.buttonCatalogueLine,
    href: '/components/button',
  },
  createComingCard('Button group'),
  createComingCard('Calendar'),
  createComingCard('Card'),
  createComingCard('Carousel'),
  createComingCard('Chart'),
  createComingCard('Checkbox'),
  createComingCard('Code block'),
  createComingCard('Collapsible'),
  createComingCard('Combobox'),
  createComingCard('Command'),
  createComingCard('Context menu'),
  {
    kind: 'live',
    name: 'Dialog',
    line: en.dialogCatalogueLine,
    href: '/components/dialog',
  },
  createComingCard('Direction'),
  createComingCard('Drawer'),
  createComingCard('Dropdown menu'),
  createComingCard('Empty'),
  createComingCard('Field'),
  createComingCard('Form'),
  createComingCard('Hover card'),
  createComingCard('Input group'),
  createComingCard('Input otp'),
  createComingCard('Item'),
  createComingCard('Kbd'),
  createComingCard('Label'),
  createComingCard('Marker'),
  createComingCard('Menubar'),
  createComingCard('Message'),
  createComingCard('Message scroller'),
  createComingCard('Native select'),
  createComingCard('Navigation menu'),
  createComingCard('Pagination'),
  createComingCard('Popover'),
  createComingCard('Progress'),
  createComingCard('Questionnaire'),
  createComingCard('Radio group'),
  createComingCard('Resizable'),
  createComingCard('Scroll area'),
  createComingCard('Select'),
  createComingCard('Separator'),
  createComingCard('Sheet'),
  createComingCard('Sidebar'),
  {
    kind: 'live',
    name: 'Skeleton',
    line: en.skeletonCatalogueLine,
    href: '/components/skeleton',
  },
  createComingCard('Slider'),
  createComingCard('Sonner'),
  createComingCard('Spinner'),
  {
    kind: 'live',
    name: 'Switch',
    line: en.switchCatalogueLine,
    href: '/components/switch',
  },
  createComingCard('Table'),
  createComingCard('Tabs'),
  {
    kind: 'live',
    name: 'Text field',
    line: en.textFieldCatalogueLine,
    href: '/components/text-field',
  },
  createComingCard('Textarea'),
  createComingCard('Toast'),
  createComingCard('Toggle'),
  createComingCard('Toggle group'),
  createComingCard('Tooltip'),
  createComingCard('Trace'),
]
