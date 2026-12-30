import { StyleSheet, View } from 'react-native'
import { Badge, type BadgeVariant } from 'touchmade/badge'
import { Card, CardDescription, CardHeader, CardTitle } from 'touchmade/card'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Separator } from 'touchmade/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'touchmade/tabs'
import { Text } from 'touchmade/text'

import copy from '@/copy/pottery-studio.json'

type StudioClass = (typeof copy.classDays)[number]['classes'][number]

export function ClassList() {
  const styles = useStyles(createStyles)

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
              <View style={styles.rows}>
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
  const styles = useStyles(createStyles)

  return (
    <>
      <Separator entrance="none" />
      <View style={styles.row}>
        <Text style={styles.hour}>{studioClass.hour}</Text>
        <View style={styles.words}>
          <Text style={styles.name}>{studioClass.name}</Text>
          <Text style={styles.teacher}>{studioClass.teacher}</Text>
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
