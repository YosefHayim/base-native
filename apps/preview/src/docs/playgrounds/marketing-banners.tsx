import { MarketingBanner } from 'base-native/marketing-banners'

import copy from '@/copy/marketing-banners.json'

import { createPlayground } from '../playground-section/playground'

const banner = copy.showcase.banner

const PROPS_OF_OTHER_CONTENTS = [
  'primaryLabel',
  'secondaryLabel',
  'actionLabel',
  'countdownLabel',
  'parts',
]

const rowsOfTextField = copy.api.filter(function isTextFieldProp(row) {
  return PROPS_OF_OTHER_CONTENTS.includes(row.name) == false
})

export const marketingBannersPlayground = createPlayground({
  control: MarketingBanner,
  apiRows: rowsOfTextField,
  importsByPath: { 'base-native/marketing-banners': { MarketingBanner } },
  start: (
    <MarketingBanner
      width="standard"
      variant="default"
      content="textField"
      eyebrow={banner.eyebrow}
      title={banner.title}
      description={banner.description}
      fieldLabel={banner.fieldLabel}
      placeholder={banner.placeholder}
      submitLabel={banner.submitLabel}
      confirmation={banner.confirmation}
      startOverLabel={banner.startOverLabel}
    />
  ),
  // Each content needs its own props, so the code of another one would not compile.
  leavesOut: ['content'],
  isWide: true,
})
