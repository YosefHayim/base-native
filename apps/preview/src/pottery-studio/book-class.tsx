import { Button } from 'base-native/button'
import { Card, CardDescription, CardHeader, CardTitle } from 'base-native/card'
import { CheckMark } from 'base-native/check-mark'
import { Checkbox } from 'base-native/checkbox'
import { useDesign } from 'base-native/design-provider'
import { Dialog } from 'base-native/dialog'
import { RadioGroup, RadioGroupItem } from 'base-native/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'base-native/select'
import { Stepper } from 'base-native/stepper'
import { TextField } from 'base-native/text-field'
import { useState } from 'react'
import { View } from 'react-native'

import copy from '@/copy/pottery-studio.json'

import { ControlRow } from './control-row'

const [firstClass = ''] = copy.bookableClasses

export function BookClass() {
  const design = useDesign()
  const [studentName, setStudentName] = useState('')
  const [hasApron, setHasApron] = useState(true)
  const [isConfirming, setIsConfirming] = useState(false)

  function handleBookPress() {
    setIsConfirming(true)
  }

  function handleDialogClose() {
    setIsConfirming(false)
  }

  return (
    <View>
      <Card entrance="none">
        <CardHeader>
          <CardTitle>{copy.bookTitle}</CardTitle>
          <CardDescription>{copy.bookLine}</CardDescription>
        </CardHeader>

        <TextField
          entrance="none"
          label={copy.nameLabel}
          placeholder={copy.nameHint}
          value={studentName}
          onChangeText={setStudentName}
        />

        <ControlRow label={copy.classLabel}>
          <Select defaultValue={firstClass} entrance="none">
            <SelectTrigger label={copy.classLabel}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {copy.bookableClasses.map(function showClass(className) {
                return (
                  <SelectItem key={className} value={className}>
                    {className}
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </ControlRow>

        <ControlRow label={copy.seatsLabel}>
          <Stepper defaultValue={2} entrance="none" max={6} />
        </ControlRow>

        <RadioGroup defaultValue="now" entrance="none">
          {copy.payments.map(function showPayment(payment) {
            return (
              <RadioGroupItem key={payment.id} value={payment.id}>
                {payment.name}
              </RadioGroupItem>
            )
          })}
        </RadioGroup>

        <ControlRow label={copy.apronLabel}>
          <Checkbox
            checked={hasApron}
            entrance="none"
            onCheckedChange={setHasApron}
          >
            <CheckMark color={design.primaryForeground} />
          </Checkbox>
        </ControlRow>

        <Button
          entrance="none"
          label={copy.bookButton}
          onPress={handleBookPress}
        />
      </Card>

      {isConfirming && (
        <Dialog
          closeLabel={copy.bookDialogClose}
          open={true}
          description={copy.bookDialogMessage}
          title={copy.bookDialogTitle}
          onOpenChange={setIsConfirming}
        >
          <Button
            entrance="none"
            label={copy.bookDialogBack}
            variant="outline"
            onPress={handleDialogClose}
          />
          <Button
            entrance="none"
            label={copy.bookDialogConfirm}
            onPress={handleDialogClose}
          />
        </Dialog>
      )}
    </View>
  )
}
