import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/tabs.json'

interface TabPanelCopy {
  panel: string
  tab: string
  title: string
}

export function TabsCardPicture() {
  return (
    <View style={styles.plate}>
      <Tabs defaultValue={copy.accountTab} entrance="none" style={styles.tabs}>
        <TabsList>{tabPanels.map(showTabTrigger)}</TabsList>
        {tabPanels.map(showTabPanel)}
      </Tabs>
    </View>
  )
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'stretch',
  },
  tabs: {
    alignSelf: 'stretch',
  },
  panelWords: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})

function showTabTrigger(panelCopy: TabPanelCopy) {
  return (
    <TabsTrigger key={panelCopy.tab} value={panelCopy.tab}>
      {panelCopy.title}
    </TabsTrigger>
  )
}

function showTabPanel(panelCopy: TabPanelCopy) {
  return (
    <TabsContent key={panelCopy.tab} value={panelCopy.tab}>
      <Text style={styles.panelWords}>{panelCopy.panel}</Text>
    </TabsContent>
  )
}

const tabPanels: readonly TabPanelCopy[] = [
  {
    panel: copy.accountPanel,
    tab: copy.accountTab,
    title: copy.account,
  },
  {
    panel: copy.passwordPanel,
    tab: copy.passwordTab,
    title: copy.password,
  },
]
