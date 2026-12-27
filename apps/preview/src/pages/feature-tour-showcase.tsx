import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { FeatureTour } from 'base-native/feature-tour'
import { useRef, useState } from 'react'
import { StyleSheet, Text, View, type ViewInstance } from 'react-native'

import copy from '@/copy/feature-tour.json'
import { docsColors } from '@/docs/docs-colors'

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
    <View style={looks.stage}>
      <View style={looks.invitation}>
        <Text style={looks.welcome}>{invitation.words}</Text>
        <Button
          entrance="none"
          label={invitation.action}
          onPress={handleStart}
          size="sm"
          variant="outline"
        />
      </View>

      <View style={looks.screen}>
        <View style={looks.top}>
          <Text style={looks.title}>{copy.showcase.title}</Text>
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

        <View collapsable={false} ref={totals} style={looks.totals}>
          {copy.showcase.totals.map(function showTotal(total) {
            return (
              <View key={total.name} style={looks.total}>
                <Text style={looks.detail}>{total.name}</Text>
                <Text style={looks.totalAmount}>{total.amount}</Text>
              </View>
            )
          })}
        </View>

        <View>
          <View collapsable={false} ref={overdueInvoice} style={looks.overdue}>
            <InvoiceRow invoice={copy.showcase.overdue} />
            <View collapsable={false} ref={remindButton} style={looks.remind}>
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
    <View style={looks.invoice}>
      <View style={looks.words}>
        <Text style={looks.client}>{invoice.client}</Text>
        <Text style={looks.detail}>{invoice.detail}</Text>
      </View>
      <Text style={looks.amount}>{invoice.amount}</Text>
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

const looks = StyleSheet.create({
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
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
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
