import { Badge, type BadgeVariant } from 'base-native/badge'
import { Card, CardDescription, CardHeader, CardTitle } from 'base-native/card'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { Separator } from 'base-native/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'base-native/tabs'
import { Text } from 'base-native/text'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/pottery-studio.json'

type StudioClass = (typeof copy.classDays)[number]['classes'][number]

export function ClassList() {
  const looks = useLooks(describeLooks)

  return (
    <Card entrance="none">
      <CardHeader>
        <CardTitle>{copy.classesTitle}</CardTitle>
        <CardDescription>{copy.classesLine}</CardDescription>
      </CardHeader>

      <Tabs defaultValue="today" entrance="none">
        <TabsList>
          <TabsTrigger value="today">{copy.todayTab}</TabsTrigger>
          <TabsTrigger value="tomorrow">{copy.tomorrowTab}</TabsTrigger>
        </TabsList>

        {copy.classDays.map(function showDay(classDay) {
          return (
            <TabsContent key={classDay.id} value={classDay.id}>
              <View style={looks.rows}>
                {classDay.classes.map(function showClass(studioClass) {
                  return (
                    <ClassRow
                      key={studioClass.hour}
                      studioClass={studioClass}
                    />
                  )
                })}
              </View>
            </TabsContent>
          )
        })}
      </Tabs>
    </Card>
  )
}

function ClassRow({ studioClass }: { studioClass: StudioClass }) {
  const looks = useLooks(describeLooks)

  return (
    <>
      <Separator entrance="none" />
      <View style={looks.row}>
        <Text style={looks.hour}>{studioClass.hour}</Text>
        <View style={looks.words}>
          <Text style={looks.name}>{studioClass.name}</Text>
          <Text style={looks.teacher}>{studioClass.teacher}</Text>
        </View>
        <Badge entrance="none" variant={pickSeatsVariant(studioClass.status)}>
          {studioClass.seats}
        </Badge>
      </View>
    </>
  )
}

function pickSeatsVariant(status: string): BadgeVariant {
  switch (status) {
    case 'open':
      return 'primary'

    case 'cancelled':
      return 'destructive'

    default:
      return 'secondary'
  }
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    // The card already has room below the last class.
    rows: {
      paddingTop: design.captionGap,
      marginBottom: -design.fieldPaddingHorizontal,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
      paddingVertical: design.fieldPaddingHorizontal,
    },
    hour: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    words: {
      flex: 1,
      minWidth: 0,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    teacher: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

prepareLooks(describeLooks)
