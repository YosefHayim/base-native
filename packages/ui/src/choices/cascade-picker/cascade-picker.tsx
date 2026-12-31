import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { useRowHeight } from '../../hooks/use-row-height'
import { describePanelLooks } from '../../overlays/panel-looks'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '../../overlays/sheet/sheet'
import { Text, TextInput } from '../../words-and-labels/text/text'
import {
  type CascadePickerProps,
  Chevron,
  OptionRow,
  SlidingColumn,
  useCascadePicker,
} from './parts'
import { type CascadeOption, opensNextStep } from './tree'

export type { CascadePickerLayout } from './parts'
export type { CascadeOption }

export function CascadePicker(settings: CascadePickerProps) {
  const {
    layout = 'inline',
    search = false,
    disabled = false,
    style,
  } = settings
  const picker = useCascadePicker(settings)
  const design = useDesign()
  const rowHeight = useRowHeight()
  const styles = useStyles(createStyles)
  const panelLooks = useStyles(describePanelLooks)
  const { words, path } = picker
  const label = words.choose

  const rowLooks = {
    disabled,
    onKeep: picker.keepRow,
    style: panelLooks.row,
    markedStyle: panelLooks.rowPointed,
    nameStyle: [panelLooks.words, styles.name],
    chosenNameStyle: panelLooks.wordsChosen,
    detailStyle: styles.detail,
    markStyle: styles.mark,
    chevronInk: design.mutedForeground,
    checkInk: design.primaryInk,
  }

  function renderNotice(sentence: string) {
    return (
      <View style={styles.notice}>
        <Text style={styles.quiet}>{sentence}</Text>
      </View>
    )
  }

  function renderColumn(step: number) {
    const choices = picker.listChoices(step)

    if (choices == null && path[step - 1]?.id == picker.failedId) {
      return (
        <View style={styles.notice}>
          <Text role="alert" style={styles.quiet}>
            {words.listFailed}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={picker.retry}
            style={styles.retryButton}
          >
            <Text style={styles.retry}>{words.tryAgain}</Text>
          </Pressable>
        </View>
      )
    }

    if (choices == null) {
      return (
        <View style={styles.notice}>
          <ActivityIndicator color={design.mutedForeground} />
          <Text style={styles.quiet}>{words.loading}</Text>
        </View>
      )
    }

    if (choices.length == 0) {
      return renderNotice(words.nothingFound)
    }

    function goBack() {
      picker.showStep(Math.max(step - 1, 0))
    }

    return (
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll}>
        <View accessibilityLabel={label} role="radiogroup">
          {choices.map(function renderOption(option, place) {
            const isChosen = path[step]?.id == option.id

            return (
              <OptionRow
                {...rowLooks}
                detail={option.description}
                isChosen={isChosen}
                key={option.id}
                onMoveDown={function focusBelow() {
                  picker.focusChoice(choices[place + 1])
                }}
                onMoveUp={function focusAbove() {
                  picker.focusChoice(choices[place - 1])
                }}
                onPress={function chooseOption() {
                  // Going on by the same choice keeps what was chosen after it.
                  if (isChosen && opensNextStep(option)) {
                    picker.showStep(step + 1)
                    return
                  }

                  picker.choose([...path.slice(0, step), option])
                }}
                onStepBack={goBack}
                option={option}
              />
            )
          })}
        </View>
      </ScrollView>
    )
  }

  function renderResults() {
    const { results } = picker

    if (results.length == 0) {
      return renderNotice(words.nothingFound)
    }

    return (
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll}>
        {results.map(function renderResult(found, place) {
          const option = found.at(-1)

          if (option == null) {
            return null
          }

          const above = found.slice(0, -1).map(function toLabel(step) {
            return step.label
          })

          return (
            <OptionRow
              {...rowLooks}
              detail={above.join(', ')}
              isChosen={false}
              key={option.id}
              onMoveDown={function focusBelow() {
                picker.focusChoice(results[place + 1]?.at(-1))
              }}
              onMoveUp={function focusAbove() {
                picker.focusChoice(results[place - 1]?.at(-1))
              }}
              onPress={function chooseResult() {
                picker.choose(found)
              }}
              option={option}
            />
          )
        })}
      </ScrollView>
    )
  }

  // One column per step when there is room, one sliding column when there isn't.
  function renderChoices() {
    const fiveRows = { height: rowHeight * SHOWN_ROWS + design.captionGap * 2 }

    if (picker.isSearching) {
      return <View style={[styles.body, fiveRows]}>{renderResults()}</View>
    }

    if (picker.isSideBySide) {
      const steps = Array.from(Array(picker.openStep + 1).keys())

      return (
        <View style={[styles.body, fiveRows, styles.columns]}>
          {steps.map(function renderStep(step) {
            // A column that appears after a choice slides in as well.
            let fromStep = step

            if (step > 0 && picker.hasChosen) {
              fromStep = step - 1
            }

            return (
              <SlidingColumn
                fromStep={fromStep}
                key={path[step - 1]?.id || ''}
                step={step}
                style={[styles.column, step > 0 && styles.columnLine]}
              >
                {renderColumn(step)}
              </SlidingColumn>
            )
          })}
        </View>
      )
    }

    return (
      <View style={[styles.body, fiveRows]}>
        <SlidingColumn step={picker.shownStep} style={styles.column}>
          {renderColumn(picker.shownStep)}
        </SlidingColumn>
      </View>
    )
  }

  // A step without a choice yet has no crumb, so the last one stays strong.
  const shownCrumb = Math.min(picker.shownStep, path.length - 1)

  const trail = (
    <View style={styles.trail}>
      {path.length == 0 && (
        <Text style={styles.placeholder}>{words.nothingChosen}</Text>
      )}

      {path.map(function renderCrumb(option, step) {
        return (
          <View key={option.id} style={styles.crumb}>
            {step > 0 && <Chevron ink={design.mutedForeground} />}

            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              hitSlop={8}
              onPress={function openThisStep() {
                picker.showStep(step)
                picker.setIsOpen(true)
              }}
            >
              <Text
                style={[
                  styles.crumbWords,
                  (picker.isSideBySide || step == shownCrumb) &&
                    styles.crumbShown,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          </View>
        )
      })}
    </View>
  )

  const choicesWithSearch = (
    <View onLayout={picker.measure}>
      {search && (
        <TextInput
          accessibilityLabel={words.search}
          editable={!disabled}
          onChangeText={picker.changeQuery}
          onKeyPress={picker.enterTheList}
          placeholder={words.search}
          placeholderTextColor={design.mutedForeground}
          focusedLook={styles.searchFocused}
          style={styles.search}
          value={picker.query}
        />
      )}

      {renderChoices()}
    </View>
  )

  if (layout == 'sheet') {
    return (
      <View style={[styles.frame, disabled && styles.disabled, style]}>
        <View style={[styles.head, styles.headAlone]}>
          {trail}

          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={function openSheet() {
              picker.setIsOpen(true)
            }}
            style={styles.openButton}
          >
            <Text style={styles.openWords}>{label}</Text>
          </Pressable>
        </View>

        <Sheet onOpenChange={picker.setIsOpen} open={picker.isOpen}>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>{label}</SheetTitle>
            </SheetHeader>
            {trail}
            {choicesWithSearch}
          </SheetContent>
        </Sheet>
      </View>
    )
  }

  return (
    <View style={[styles.frame, disabled && styles.disabled, style]}>
      <View style={styles.head}>{trail}</View>
      {choicesWithSearch}
    </View>
  )
}

const SHOWN_ROWS = 5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderCurve: 'continuous',
      borderRadius: design.radiusPanel,
      backgroundColor: design.background,
    },
    disabled: { opacity: design.disabledOpacity },
    head: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 56,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    trail: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 6,
      rowGap: 4,
      minHeight: 24,
    },
    crumb: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    crumbWords: {
      color: design.mutedForeground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    crumbShown: { color: design.foreground },
    placeholder: {
      color: design.mutedForeground,
      fontSize: design.bodySize,
    },
    searchFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    search: {
      height: design.controlHeightLarge,
      marginHorizontal: 8,
      marginTop: 8,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusLarge,
      borderWidth: 1,
      borderColor: design.transparent,
      backgroundColor: design.secondary,
      color: design.foreground,
      // Phones zoom into a field with smaller words than this.
      fontSize: 16,
    },
    headAlone: { borderBottomWidth: 0 },
    body: { overflow: 'hidden' },
    columns: { flexDirection: 'row' },
    column: { flex: 1, height: '100%' },
    columnLine: { borderStartWidth: 1, borderColor: design.border },
    scroll: { flex: 1, padding: design.captionGap },
    name: { flex: 1 },
    detail: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    mark: { width: 18, alignItems: 'center' },
    notice: {
      flex: 1,
      minHeight: 120,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    quiet: { color: design.mutedForeground, fontSize: design.labelSize },
    retryButton: {
      height: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    retry: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    openButton: {
      height: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.primary,
    },
    openWords: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
