import { Poll } from 'base-native/poll'
import { StyleSheet } from 'react-native'

import copy from '@/copy/poll.json'

export function PollSample() {
  return (
    <Poll
      defaultValue={['lisbon']}
      label={copy.sampleQuestion}
      options={copy.sampleOptions}
      style={looks.poll}
    />
  )
}

const looks = StyleSheet.create({
  poll: {
    width: 200,
    alignSelf: 'center',
  },
})
