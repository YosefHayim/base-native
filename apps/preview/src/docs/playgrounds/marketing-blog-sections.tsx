import { MarketingBlogSections } from 'base-native/marketing-blog-sections'

import copy from '@/copy/marketing-blog-sections.json'

import { createPlayground } from '../playground-section/playground'

const shownPosts = copy.section.posts.slice(0, 3)
const journal = { ...copy.section, posts: shownPosts }

// The "BlogPost." rows are fields of a post, not props of the section.
const rowsOfRealProps = copy.api.filter(function isRealProp(row) {
  return row.name.startsWith('BlogPost.') == false
})

export const marketingBlogSectionsPlayground = createPlayground({
  control: MarketingBlogSections,
  apiRows: rowsOfRealProps,
  importsByPath: {
    'base-native/marketing-blog-sections': { MarketingBlogSections },
  },
  start: <MarketingBlogSections layout="simple03" copy={journal} />,
  kinds: {
    layout: {
      type: 'choice',
      choices: [
        'featuredPost01',
        'featuredPost02',
        'featuredPost03',
        'featuredPost04',
        'simple01',
        'simple02',
        'simple03',
        'simple04',
        'simple05',
        'simple06',
        'sidebar01',
        'sidebar02',
        'alternative01',
        'alternative02',
        'alternative03',
        'alternative04',
        'leftAligned01',
        'leftAligned02',
        'centered01',
        'centered02',
        'split01',
        'split02',
        'carousel01',
        'carousel02',
      ],
    },
  },
  isWide: true,
})
