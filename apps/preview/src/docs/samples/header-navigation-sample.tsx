import { HeaderNavigation } from 'base-native/header-navigation'
import { theme } from 'base-native/theme'

import copy from '@/copy/header-navigation.json'

import { FittedSample } from './sample-frame'

interface HeaderLink {
  name: string
  sublinks: readonly string[]
}

export function HeaderNavigationSample() {
  return (
    <FittedSample
      sampleHeight={headerSampleHeight}
      sampleWidth={headerSampleWidth}
    >
      <HeaderNavigation
        closeMenuLabel={copy.closeMenu}
        currentCaption={copy.currentCaption}
        entrance="none"
        links={harborLinks}
        menuLabel={copy.menu}
        primaryAction={copy.newNote}
        productName={copy.productName}
        secondaryAction={copy.invite}
        tier="simple"
      />
    </FittedSample>
  )
}

const headerBarMinHeight = 64
const headerLineWidth = 1
const headerLinkCount = 4
const headerActionCount = 3
const headerClusterCount = 3
const headerChoicePadding = theme.buttonPaddingSmall * 2
const headerBrandWidth = copy.productName.length * theme.bodySize
const headerLinkLetters =
  copy.desk.length +
  copy.calendar.length +
  copy.tasks.length +
  copy.notes.length
const headerLinkGapCount = headerLinkCount - 1
const headerLinkWidth =
  headerLinkLetters * theme.labelSize +
  headerLinkCount * headerChoicePadding +
  headerLinkGapCount * theme.captionGap
const headerActionLetters =
  copy.invite.length + copy.newNote.length + copy.menu.length
const headerActionGapCount = headerActionCount - 1
const headerActionWidth =
  headerActionLetters * theme.labelSize +
  headerActionCount * headerChoicePadding +
  headerActionGapCount * theme.actionGap
const headerClusterGapCount = headerClusterCount - 1
const headerSampleWidth =
  theme.dialogPadding +
  theme.dialogPadding +
  headerBrandWidth +
  headerLinkWidth +
  headerActionWidth +
  headerClusterGapCount * theme.actionGap
const headerSampleHeight = headerBarMinHeight + headerLineWidth

const harborLinks: readonly HeaderLink[] = [
  {
    name: copy.desk,
    sublinks: [copy.inbox, copy.drafts, copy.sent],
  },
  {
    name: copy.calendar,
    sublinks: [copy.today, copy.week, copy.month],
  },
  {
    name: copy.tasks,
    sublinks: [copy.openTasks, copy.doneTasks, copy.laterTasks],
  },
  {
    name: copy.notes,
    sublinks: [copy.allNotes, copy.pinnedNotes, copy.archivedNotes],
  },
]
