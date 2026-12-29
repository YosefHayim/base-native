// Stands in for the App.tsx of a new Expo app, and draws the showcase of every
// component in one folder of the kit: /?folder=buttons
import { Component, type ReactNode } from 'react'
import { ScrollView, Text, View } from 'react-native'

// eslint-disable-next-line import/no-unresolved -- fill-new-app.mjs writes it.
import { showcases } from './showcases'

interface ProblemEdgeProps {
  name: string
  children: ReactNode
}

interface ProblemEdgeState {
  problem: Error | null
}

// A component that breaks says so in its own place, so the others still appear.
class ProblemEdge extends Component<ProblemEdgeProps, ProblemEdgeState> {
  state: ProblemEdgeState = { problem: null }

  static getDerivedStateFromError(problem: Error) {
    return { problem }
  }

  render() {
    const { name, children } = this.props
    const { problem } = this.state

    if (problem != null) {
      return <Text testID="problem">{`${name}: ${problem.message}`}</Text>
    }

    return children
  }
}

const address = new URL(window.location.href)
const folder = address.searchParams.get('folder')

const showcasesOfFolder = showcases.filter(function isInFolder(showcase) {
  return showcase.folder == folder
})

export default function App() {
  return (
    <ScrollView>
      {showcasesOfFolder.map(function drawShowcase({ name, Showcase }) {
        return (
          <View key={name} id={name} testID="showcase">
            <ProblemEdge name={name}>
              <Showcase />
            </ProblemEdge>
          </View>
        )
      })}
    </ScrollView>
  )
}
