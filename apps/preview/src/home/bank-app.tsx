import { StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { Button } from 'touchmade/button'
import { CreditCard } from 'touchmade/credit-card'
import { NumberTicker, writeWithCommas } from 'touchmade/number-ticker'
import { SavingsJar } from 'touchmade/savings-jar'
import { Switch } from 'touchmade/switch'
import { TabBar, type TabBarTab } from 'touchmade/tab-bar'

import copy from '@/copy/home.json'

import { rowLooks } from './row-looks'

const deposit = 50

const tabs: TabBarTab[] = [
  {
    name: 'home',
    label: copy.bankHomeTab,
    icon: 'home',
    count: null,
    hasDot: false,
  },
  {
    name: 'card',
    label: copy.bankCardTab,
    icon: 'wallet',
    count: null,
    hasDot: false,
  },
  {
    name: 'goal',
    label: copy.bankGoalTab,
    icon: 'coins',
    count: null,
    hasDot: true,
  },
]

export interface Bank {
  tab: string
  balance: number
  saved: number
  isCardFrozen: boolean
}

export const firstBank: Bank = {
  tab: 'home',
  balance: 8240,
  saved: 1240,
  isCardFrozen: false,
}

interface BankScreenProps {
  bank: Bank
  onBankChange: (bank: Bank) => void
}

// One app, drawn once. The page shows it on three devices at the same time.
export function BankApp({ bank, onBankChange }: BankScreenProps) {
  return (
    <View style={styles.app}>
      <View style={styles.screen}>
        {bank.tab == 'home' && (
          <HomeScreen bank={bank} onBankChange={onBankChange} />
        )}
        {bank.tab == 'card' && (
          <CardScreen bank={bank} onBankChange={onBankChange} />
        )}
        {bank.tab == 'goal' && (
          <GoalScreen bank={bank} onBankChange={onBankChange} />
        )}
      </View>

      <TabBar
        entrance="none"
        tabs={tabs}
        value={bank.tab}
        onValueChange={function changeTab(tab) {
          onBankChange({ ...bank, tab })
        }}
      />
    </View>
  )
}

function HomeScreen({ bank, onBankChange }: BankScreenProps) {
  return (
    <>
      <View style={rowLooks.row}>
        <View>
          <Text style={rowLooks.line}>{copy.bankBalance}</Text>
          <NumberTicker format={writeEuros} value={bank.balance} />
        </View>
        <Avatar entrance="none" name={copy.bankOwner} size="lg" />
      </View>

      <Button
        entrance="none"
        label={copy.bankMove}
        onPress={function moveMoney() {
          onBankChange(moveToGoal(bank))
        }}
      />

      <View style={styles.payments}>
        {copy.bankPayments.map(function showPayment(payment) {
          return (
            <View key={payment.name} style={rowLooks.row}>
              <View>
                <Text style={rowLooks.name}>{payment.name}</Text>
                <Text style={rowLooks.line}>{payment.line}</Text>
              </View>
              <Text style={rowLooks.name}>{payment.amount}</Text>
            </View>
          )
        })}
      </View>
    </>
  )
}

function CardScreen({ bank, onBankChange }: BankScreenProps) {
  return (
    <>
      <Text style={rowLooks.title}>{copy.bankCard}</Text>

      <View style={[styles.middle, bank.isCardFrozen && styles.frozenCard]}>
        <CreditCard
          company={copy.bank}
          entrance="none"
          expiry={copy.bankCardExpiry}
          holder={copy.bankOwner}
          lastDigits={copy.bankCardDigits}
          width={232}
        />
      </View>

      <View style={rowLooks.row}>
        <View>
          <Text style={rowLooks.name}>{copy.bankFreeze}</Text>
          <Text style={rowLooks.line}>{copy.bankFreezeLine}</Text>
        </View>
        <Switch
          checked={bank.isCardFrozen}
          entrance="none"
          label={copy.bankFreeze}
          onCheckedChange={function freezeCard(isCardFrozen) {
            onBankChange({ ...bank, isCardFrozen })
          }}
        />
      </View>
    </>
  )
}

function GoalScreen({ bank, onBankChange }: BankScreenProps) {
  return (
    <>
      <View style={styles.middle}>
        <SavingsJar
          format={writeEuros}
          label={copy.bankGoal}
          max={2000}
          value={bank.saved}
        />
      </View>

      <Button
        entrance="none"
        label={copy.bankAdd}
        onPress={function addMoney() {
          onBankChange(moveToGoal(bank))
        }}
      />
    </>
  )
}

function moveToGoal(bank: Bank): Bank {
  return {
    ...bank,
    balance: bank.balance - deposit,
    saved: bank.saved + deposit,
  }
}

function writeEuros(amount: number): string {
  return `€${writeWithCommas(amount)}`
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    minHeight: 0,
  },
  screen: {
    width: '100%',
    maxWidth: 372,
    flex: 1,
    alignSelf: 'center',
    gap: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    overflow: 'hidden',
  },
  payments: {
    gap: 18,
    marginTop: 6,
  },
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frozenCard: {
    opacity: 0.45,
  },
})
