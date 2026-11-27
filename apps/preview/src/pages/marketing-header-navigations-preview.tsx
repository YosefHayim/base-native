import {
  MarketingHeaderNavigation,
  type MarketingHeaderCard,
  type MarketingHeaderFooter,
  type MarketingHeaderGroup,
  type MarketingHeaderNavigationProps,
  type MarketingHeaderPost,
  type MarketingHeaderSpotlight,
} from 'base-native/marketing-header-navigations'
import copy from '@/copy/marketing-header-navigations.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const ENTRANCE_NONE = 'none'

const workspaceGroup: MarketingHeaderGroup = {
  heading: copy.workspaceHeading,
  links: [
    {
      badge: copy.overviewBadge,
      description: copy.overviewDescription,
      name: copy.overviewName,
    },
    { description: copy.projectsDescription, name: copy.projectsName },
    { description: copy.documentsDescription, name: copy.documentsName },
    { description: copy.insightsDescription, name: copy.insightsName },
  ],
  name: copy.productLink,
}

const teamsGroup: MarketingHeaderGroup = {
  heading: copy.teamsHeading,
  links: [
    { description: copy.designDescription, name: copy.designName },
    { description: copy.engineeringDescription, name: copy.engineeringName },
    { description: copy.marketingDescription, name: copy.marketingName },
    { description: copy.operationsDescription, name: copy.operationsName },
  ],
  name: copy.productLink,
}

const learnGroup: MarketingHeaderGroup = {
  heading: copy.learnHeading,
  links: [
    { description: copy.guidesDescription, name: copy.guidesName },
    { description: copy.templatesDescription, name: copy.templatesName },
    { description: copy.changelogDescription, name: copy.changelogName },
    { description: copy.helpDescription, name: copy.helpName },
  ],
  name: copy.productLink,
}

const aboutGroup: MarketingHeaderGroup = {
  heading: copy.aboutHeading,
  links: [
    { description: copy.aboutUsDescription, name: copy.aboutUsName },
    { description: copy.careersDescription, name: copy.careersName },
    { description: copy.customersDescription, name: copy.customersName },
    { description: copy.contactDescription, name: copy.contactName },
  ],
  name: copy.productLink,
}

const ALL_GROUPS = [workspaceGroup, teamsGroup, learnGroup, aboutGroup]
const SHORT_GROUPS = [workspaceGroup, teamsGroup]

const MENU_FOOTER: MarketingHeaderFooter = {
  note: copy.footerNote,
  primaryLabel: copy.footerPrimary,
  secondaryLabel: copy.footerSecondary,
}

const SPOTLIGHT: MarketingHeaderSpotlight = {
  actionLabel: copy.spotlightAction,
  body: copy.spotlightBody,
  eyebrow: copy.spotlightEyebrow,
  imageLabel: copy.spotlightImage,
  title: copy.spotlightTitle,
}

const CARDS: readonly MarketingHeaderCard[] = [
  {
    actionLabel: copy.cardOneAction,
    body: copy.cardOneBody,
    mark: copy.cardOneMark,
    title: copy.cardOneTitle,
  },
  {
    actionLabel: copy.cardTwoAction,
    body: copy.cardTwoBody,
    mark: copy.cardTwoMark,
    title: copy.cardTwoTitle,
  },
  {
    actionLabel: copy.cardThreeAction,
    body: copy.cardThreeBody,
    mark: copy.cardThreeMark,
    title: copy.cardThreeTitle,
  },
]

const POSTS: readonly MarketingHeaderPost[] = [
  {
    category: copy.postOneCategory,
    imageLabel: copy.postOneImage,
    meta: copy.postOneMeta,
    title: copy.postOneTitle,
  },
  {
    category: copy.postTwoCategory,
    imageLabel: copy.postTwoImage,
    meta: copy.postTwoMeta,
    title: copy.postTwoTitle,
  },
  {
    category: copy.postThreeCategory,
    imageLabel: copy.postThreeImage,
    meta: copy.postThreeMeta,
    title: copy.postThreeTitle,
  },
]

const BAR = {
  brand: copy.brand,
  links: [
    copy.productLink,
    copy.solutionsLink,
    copy.resourcesLink,
    copy.companyLink,
  ],
  primaryAction: copy.startFree,
  secondaryAction: copy.signIn,
}

interface HeaderSample {
  api: string
  name: string
  props: MarketingHeaderNavigationProps
}

const HEADER_SAMPLES: readonly HeaderSample[] = [
  {
    api: copy.dropdownFooterApi,
    name: copy.dropdownFooterCase,
    props: {
      ...BAR,
      design: 'dropdownFooter',
      footer: MENU_FOOTER,
      groups: ALL_GROUPS,
    },
  },
  {
    api: copy.dropdownFeatureApi,
    name: copy.dropdownFeatureCase,
    props: {
      ...BAR,
      design: 'dropdownFeature',
      feature: SPOTLIGHT,
      groups: SHORT_GROUPS,
    },
  },
  {
    api: copy.dropdownWideApi,
    name: copy.dropdownWideCase,
    props: { ...BAR, design: 'dropdownWide', groups: ALL_GROUPS },
  },
  {
    api: copy.twoColumnApi,
    name: copy.twoColumnCase,
    props: { ...BAR, design: 'twoColumn', groups: ALL_GROUPS },
  },
  {
    api: copy.twoColumnFooterApi,
    name: copy.twoColumnFooterCase,
    props: {
      ...BAR,
      design: 'twoColumnFooter',
      footer: MENU_FOOTER,
      groups: ALL_GROUPS,
    },
  },
  {
    api: copy.twoColumnSidebarApi,
    name: copy.twoColumnSidebarCase,
    props: {
      ...BAR,
      design: 'twoColumnSidebar',
      groups: ALL_GROUPS,
      sidebar: SPOTLIGHT,
    },
  },
  {
    api: copy.threeColumnApi,
    name: copy.threeColumnCase,
    props: { ...BAR, design: 'threeColumn', groups: ALL_GROUPS },
  },
  {
    api: copy.threeColumnFooterApi,
    name: copy.threeColumnFooterCase,
    props: {
      ...BAR,
      design: 'threeColumnFooter',
      footer: MENU_FOOTER,
      groups: ALL_GROUPS,
    },
  },
  {
    api: copy.threeColumnSidebarApi,
    name: copy.threeColumnSidebarCase,
    props: {
      ...BAR,
      design: 'threeColumnSidebar',
      groups: ALL_GROUPS,
      sidebar: SPOTLIGHT,
    },
  },
  {
    api: copy.fourColumnApi,
    name: copy.fourColumnCase,
    props: { ...BAR, design: 'fourColumn', groups: ALL_GROUPS },
  },
  {
    api: copy.fourColumnFooterApi,
    name: copy.fourColumnFooterCase,
    props: {
      ...BAR,
      design: 'fourColumnFooter',
      footer: MENU_FOOTER,
      groups: ALL_GROUPS,
    },
  },
  {
    api: copy.fourColumnSidebarApi,
    name: copy.fourColumnSidebarCase,
    props: {
      ...BAR,
      design: 'fourColumnSidebar',
      groups: ALL_GROUPS,
      sidebar: SPOTLIGHT,
    },
  },
  {
    api: copy.floatingApi,
    name: copy.floatingCase,
    props: { ...BAR, design: 'floating', groups: ALL_GROUPS },
  },
  {
    api: copy.floatingFeatureApi,
    name: copy.floatingFeatureCase,
    props: {
      ...BAR,
      design: 'floatingFeature',
      feature: SPOTLIGHT,
      groups: SHORT_GROUPS,
    },
  },
  {
    api: copy.floatingSidebarApi,
    name: copy.floatingSidebarCase,
    props: {
      ...BAR,
      design: 'floatingSidebar',
      groups: ALL_GROUPS,
      sidebar: SPOTLIGHT,
    },
  },
  {
    api: copy.slimApi,
    name: copy.slimCase,
    props: { ...BAR, design: 'slim', groups: ALL_GROUPS },
  },
  {
    api: copy.slimFooterApi,
    name: copy.slimFooterCase,
    props: {
      ...BAR,
      design: 'slimFooter',
      footer: MENU_FOOTER,
      groups: ALL_GROUPS,
    },
  },
  {
    api: copy.featureCardsApi,
    name: copy.featureCardsCase,
    props: { ...BAR, cards: CARDS, design: 'featureCards' },
  },
  {
    api: copy.featuredPostsApi,
    name: copy.featuredPostsCase,
    props: { ...BAR, design: 'featuredPosts', posts: POSTS },
  },
  {
    api: copy.blogPostsApi,
    name: copy.blogPostsCase,
    props: { ...BAR, design: 'blogPosts', posts: POSTS },
  },
]

function showHeaderSample(sample: HeaderSample) {
  return (
    <SampleCase
      key={sample.name}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <MarketingHeaderNavigation {...sample.props} entrance={ENTRANCE_NONE} />
    </SampleCase>
  )
}

export function MarketingHeaderNavigationsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {HEADER_SAMPLES.map(showHeaderSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
