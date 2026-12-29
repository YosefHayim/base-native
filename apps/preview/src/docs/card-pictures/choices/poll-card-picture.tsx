import { StyleSheet } from 'react-native'
import { Poll } from 'touchmade/poll'

import copy from '@/copy/poll.json'

export function PollCardPicture() {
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
