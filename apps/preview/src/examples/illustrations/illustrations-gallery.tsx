import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Illustration } from 'touchmade/illustration'
import { SearchBar } from 'touchmade/search-bar'

import copy from '@/copy/illustrations.json'
import {
  findScenes,
  readSceneTitle,
  type SceneGroup,
  type SceneListing,
  sceneGroups,
  writeSceneCode,
  writeSceneSubject,
} from '@/docs/catalogue/illustration-scenes'
import { ExampleCase, ExampleGroup } from '@/docs/component-page/example-case'

export function IllustrationsGallery() {
  const [typedText, setTypedText] = useState('')
  const foundGroups = findScenes(sceneGroups, typedText)

  return (
    <>
      <SearchBar
        entrance="none"
        label={copy.searchLabel}
        placeholder={copy.searchLabel}
        showCancel={false}
        value={typedText}
        onChangeText={setTypedText}
      />

      {foundGroups.map(function insertGroup(group) {
        return <SceneGroupSection key={group.title} group={group} />
      })}

      {foundGroups.length == 0 && (
        <View aria-live="polite" style={styles.nothingFound}>
          <Illustration entrance="none" subject="search" />
          <Text style={styles.nothingFoundTitle}>
            {`${copy.nothingFoundTitle} “${typedText.trim()}”`}
          </Text>
          <Text style={styles.nothingFoundLine}>{copy.nothingFoundLine}</Text>
        </View>
      )}
    </>
  )
}

interface SceneGroupSectionProps {
  group: SceneGroup
}

function SceneGroupSection({ group }: SceneGroupSectionProps) {
  return (
    <ExampleGroup note={group.note} title={group.title}>
      {group.scenes.map(function insertScene(scene) {
        return <SceneCase key={scene.name} scene={scene} />
      })}
    </ExampleGroup>
  )
}

interface SceneCaseProps {
  scene: SceneListing
}

function SceneCase({ scene }: SceneCaseProps) {
  const title = readSceneTitle(scene)

  return (
    <ExampleCase
      api={writeSceneSubject(scene)}
      codeToCopy={writeSceneCode(scene)}
      name={title}
      span="gallery"
    >
      <Illustration entrance="none" label={title} subject={scene.subject} />
    </ExampleCase>
  )
}

const styles = StyleSheet.create({
  nothingFound: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 48,
  },
  nothingFoundTitle: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  nothingFoundLine: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
})
