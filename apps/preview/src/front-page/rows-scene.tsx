import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import type { ThemeMode } from 'touchmade/theme-toggle'
import { writeWithKitCounts } from '@/docs/catalogue/kit-counts'
import { ActionLink } from '@/docs/shell/action-link'
import { docsColors } from '@/docs/theme/docs-colors'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { CopyCommand } from '@/home/copy-command'

import { AgentStream } from './agent-stream'
import { type DesignChoices, DesignControl } from './design-control'
import { MovingRow } from './moving-row'
import { NameStream } from './name-stream'
import type { ChosenPart } from './row-slot'
import type { RowMotions } from './use-forward'
import words from './words.json'

interface RowsSceneProps {
  motions: RowMotions
  choices: DesignChoices
  // Pressed, but its script isn't there yet.
  awaited: ChosenPart | null
  onChoicesChange: (choices: DesignChoices) => void
  onOpen: (chosen: ChosenPart) => void
}

export function pickOppositeTheme(themeMode: ThemeMode): ThemeMode {
  if (themeMode == 'light') {
    return 'dark'
  }

  return 'light'
}

// The claim, and the kit passing by under it: one row stands on the edge
// between two grounds, the other hangs from it in the opposite light.
export function RowsScene({
  motions,
  choices,
  awaited,
  onChoicesChange,
  onOpen,
}: RowsSceneProps) {
  const pageTheme = usePageTheme()
  const oppositeTheme = pickOppositeTheme(pageTheme)

  function standStill() {
    motions.day.current?.freeze()
    motions.night.current?.freeze()
  }

  return (
    <div id="rows-scene">
      <div data-ground="day" data-theme-scope={pageTheme}>
        <div id="rows-words">
          <Text
            aria-level={1}
            id="rows-title"
            role="heading"
            style={styles.title}
          >
            <Text>{`${words.headline}\n`}</Text>
            <Text style={styles.titleEnd}>{words.headlineEnd}</Text>
          </Text>

          <div id="rows-introduction">
            <Text style={styles.introduction}>
              {writeWithKitCounts(words.introduction)}
            </Text>
            <div id="rows-actions">
              <ActionLink href="/components" label={words.browse} size="lg" />
              <CopyCommand command={words.buttonCommand} />
            </div>
          </div>
        </div>

        <AgentStream />

        <MovingRow
          awaited={awaited}
          motionRef={motions.day}
          side="day"
          themeMode={pageTheme}
          onOpen={onOpen}
        />
      </div>

      <div
        data-ground="night"
        data-rows-design=""
        data-theme-scope={oppositeTheme}
      >
        <DesignControl
          choices={choices}
          onBeforeChange={standStill}
          onChoicesChange={onChoicesChange}
        />

        <MovingRow
          awaited={awaited}
          motionRef={motions.night}
          side="night"
          themeMode={oppositeTheme}
          onOpen={onOpen}
        />

        <NameStream />
      </div>
    </div>
  )
}

const styles = StyleSheet.create({
  title: {
    color: design.foreground,
    fontWeight: '600',
  },
  titleEnd: {
    color: docsColors.faint,
  },
  introduction: {
    color: design.mutedForeground,
    fontSize: 17,
    lineHeight: 26,
  },
})
