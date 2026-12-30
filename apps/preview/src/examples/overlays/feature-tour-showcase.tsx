import { useRef, useState } from 'react'
import { StyleSheet, Text, View, type ViewInstance } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { FeatureTour } from 'touchmade/feature-tour'

import copy from '@/copy/feature-tour.json'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { docsColors } from '@/docs/theme/docs-colors'

interface Invoice {
  client: string
  detail: string
  amount: string
}

interface InvoiceRowProps {
  invoice: Invoice
}

export function FeatureTourShowcase() {
  const [isTourOpen, setIsTourOpen] = useState(false)
  const [hasSeenTour, setHasSeenTour] = useState(false)
  const [hasDraft, setHasDraft] = useState(false)
  const [isReminded, setIsReminded] = useState(false)

  const createButton = useRef<ViewInstance>(null)
  const totals = useRef<ViewInstance>(null)
  const overdueInvoice = useRef<ViewInstance>(null)
  const remindButton = useRef<ViewInstance>(null)

  const steps = [
    { target: createButton, ...copy.showcase.steps.create },
    { target: totals, ...copy.showcase.steps.totals },
    { target: overdueInvoice, ...copy.showcase.steps.overdue },
    { target: remindButton, ...copy.showcase.steps.remind },
  ]

  function handleStart() {
    setIsTourOpen(true)
  }

  function handleTourOpenChange(nextOpen: boolean) {
    setIsTourOpen(nextOpen)
    setHasSeenTour(true)
  }

  function handleCreate() {
    setHasDraft(true)
  }

  function handleRemind() {
    setIsReminded(true)
  }

  const invitation = pickInvitation(hasSeenTour)

  return (
    <View style={styles.stage}>
      <View style={styles.invitation}>
        <Text style={styles.welcome}>{invitation.words}</Text>
        <Button
          entrance="none"
          label={invitation.action}
          onPress={handleStart}
          size="sm"
          variant="outline"
        />
      </View>

      <View style={styles.screen}>
        <View style={styles.top}>
          <ShowcaseTitle>{copy.showcase.title}</ShowcaseTitle>
          <View collapsable={false} ref={createButton}>
            <Button
              entrance="none"
              disabled={hasDraft}
              label={copy.showcase.create}
              onPress={handleCreate}
              size="sm"
            />
          </View>
        </View>

        <View collapsable={false} ref={totals} style={styles.totals}>
          {copy.showcase.totals.map(function showTotal(total) {
            return (
              <View key={total.name} style={styles.total}>
                <Text style={styles.detail}>{total.name}</Text>
                <Text style={styles.totalAmount}>{total.amount}</Text>
              </View>
            )
          })}
        </View>

        <View>
          <View collapsable={false} ref={overdueInvoice} style={styles.overdue}>
            <InvoiceRow invoice={copy.showcase.overdue} />
            <View collapsable={false} ref={remindButton} style={styles.remind}>
              <Button
                entrance="none"
                disabled={isReminded}
                label={pickRemindLabel(isReminded)}
                onPress={handleRemind}
                size="sm"
                variant="secondary"
              />
            </View>
          </View>

          <CrossFade name={String(hasDraft)}>
            {hasDraft && <InvoiceRow invoice={copy.showcase.draft} />}
          </CrossFade>

          {copy.showcase.invoices.map(function showInvoice(invoice) {
            return <InvoiceRow invoice={invoice} key={invoice.detail} />
          })}
        </View>
      </View>

      <FeatureTour
        onOpenChange={handleTourOpenChange}
        open={isTourOpen}
        steps={steps}
      />
    </View>
  )
}

function InvoiceRow({ invoice }: InvoiceRowProps) {
  return (
    <View style={styles.invoice}>
      <View style={styles.words}>
        <Text style={styles.client}>{invoice.client}</Text>
        <Text style={styles.detail}>{invoice.detail}</Text>
      </View>
      <Text style={styles.amount}>{invoice.amount}</Text>
    </View>
  )
}

function pickInvitation(hasSeenTour: boolean) {
  if (hasSeenTour) {
    return { words: copy.showcase.finished, action: copy.showcase.again }
  }

  return { words: copy.showcase.welcome, action: copy.showcase.start }
}

function pickRemindLabel(isReminded: boolean) {
  if (isReminded) {
    return copy.showcase.reminded
  }

  return copy.showcase.remind
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    maxWidth: 480,
    gap: 16,
  },
  invitation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  welcome: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  screen: {
    gap: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  // Two beside each other, or below each other where an amount would break.
  total: {
    flexGrow: 1,
    flexBasis: 112,
    gap: 4,
    padding: 12,
    borderRadius: design.radiusLarge,
    borderCurve: 'continuous',
    backgroundColor: design.accent,
  },
  totalAmount: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  overdue: {
    paddingBottom: 4,
    marginBottom: 8,
  },
  remind: {
    alignSelf: 'flex-start',
  },
  invoice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
  },
  words: {
    flexShrink: 1,
    gap: 2,
  },
  client: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  detail: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  amount: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
})
