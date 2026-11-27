import {
  MarketingBlogListing,
  type MarketingBlogListingLayout,
  type MarketingBlogListingProps,
} from 'base-native/marketing-blog-listing-pages'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/marketing-blog-listing-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ListingSample {
  api: string
  layout: MarketingBlogListingLayout
  name: string
}

const LISTING_SAMPLES: readonly ListingSample[] = [
  {
    api: copy.standardGridApi,
    layout: 'standardGrid',
    name: copy.standardGridName,
  },
  {
    api: copy.featuredHeroApi,
    layout: 'featuredHero',
    name: copy.featuredHeroName,
  },
  {
    api: copy.sidebarListApi,
    layout: 'sidebarList',
    name: copy.sidebarListName,
  },
  {
    api: copy.magazineApi,
    layout: 'magazine',
    name: copy.magazineName,
  },
  {
    api: copy.minimalApi,
    layout: 'minimal',
    name: copy.minimalName,
  },
  {
    api: copy.categoryTabsApi,
    layout: 'categoryTabs',
    name: copy.categoryTabsName,
  },
  {
    api: copy.darkBrandApi,
    layout: 'darkBrand',
    name: copy.darkBrandName,
  },
  {
    api: copy.editorialApi,
    layout: 'editorial',
    name: copy.editorialName,
  },
  {
    api: copy.newsletterSplitApi,
    layout: 'newsletterSplit',
    name: copy.newsletterSplitName,
  },
  {
    api: copy.archiveApi,
    layout: 'archive',
    name: copy.archiveName,
  },
]

const previewScreen = {
  allCategoryLabel: copy.allCategoryLabel,
  archiveGroups: copy.archiveGroups,
  categories: copy.categories,
  filterConfirmation: copy.filterConfirmation,
  footerLinks: copy.footerLinks,
  footerNote: copy.footerNote,
  heroAction: copy.heroAction,
  heroCaption: copy.heroCaption,
  heroIntro: copy.heroIntro,
  heroTitle: copy.heroTitle,
  loadMoreConfirmation: copy.loadMoreConfirmation,
  loadMoreLabel: copy.loadMoreLabel,
  menuLabels: copy.menuLabels,
  newsletterAction: copy.newsletterAction,
  newsletterConfirmation: copy.newsletterConfirmation,
  newsletterDescription: copy.newsletterDescription,
  newsletterEmailLabel: copy.newsletterEmailLabel,
  newsletterPlaceholder: copy.newsletterPlaceholder,
  newsletterTitle: copy.newsletterTitle,
  noResults: copy.noResults,
  postListTitle: copy.postListTitle,
  posts: copy.posts,
  primaryAction: copy.primaryAction,
  productName: copy.productName,
  recentTitle: copy.recentTitle,
  searchLabel: copy.searchLabel,
  searchPlaceholder: copy.searchPlaceholder,
  secondaryAction: copy.secondaryAction,
  sidebarLines: copy.sidebarLines,
  sidebarTitle: copy.sidebarTitle,
} satisfies Omit<MarketingBlogListingProps, 'layout' | 'entrance'>

function showListingSample(sample: ListingSample) {
  return (
    <SampleCase
      key={sample.layout}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <View style={looks.fill}>
        <MarketingBlogListing
          {...previewScreen}
          entrance="none"
          layout={sample.layout}
        />
      </View>
    </SampleCase>
  )
}

export function MarketingBlogListingPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutsNote} title={copy.layoutsTitle}>
        {LISTING_SAMPLES.map(showListingSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
