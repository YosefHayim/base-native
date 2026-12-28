import { Component, type PropsWithChildren, startTransition } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'

import copy from '@/copy/home.json'
import { loadedSamples } from '@/docs/loaded-samples'
import en from '@/en.json'

interface GroupLossState {
  isLost: boolean
}

// When the samples of a group don't load, only the group is lost and the rest
// of the front page stays.
export class GroupLossBoundary extends Component<
  PropsWithChildren,
  GroupLossState
> {
  override state = { isLost: false }

  static getDerivedStateFromError() {
    return { isLost: true }
  }

  // Whoever chooses the group once more asks for its samples again.
  override componentWillUnmount() {
    loadedSamples.forgetLost()
  }

  // The message stays until the samples are there.
  tryAgain = () => {
    loadedSamples.forgetLost()
    startTransition(() => {
      this.setState({ isLost: false })
    })
  }

  override render() {
    if (this.state.isLost == false) {
      return this.props.children
    }

    return (
      <View role="alert" style={looks.lost}>
        <Text style={looks.lostWords}>{copy.groupLost}</Text>
        <Button label={en.pageTryAgain} size="sm" onPress={this.tryAgain} />
      </View>
    )
  }
}

const looks = StyleSheet.create({
  lost: {
    flex: 1,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  lostWords: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
})
