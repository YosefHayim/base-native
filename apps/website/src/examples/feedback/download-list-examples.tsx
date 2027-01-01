import type { ComponentProps } from 'react'
import { DownloadList } from 'touchmade/download-list'

import copy from '@/copy/download-list.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  chapters,
  doneDownloads,
  failedDownloads,
  film,
  guide,
  missingDownloads,
  pausedDownloads,
  photos,
} from './download-list-example'

export function DownloadListExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <StillList downloads={pausedDownloads} />
        </ExampleCase>
        <ExampleCase api={copy.failedApi} name={copy.failedName} span="half">
          <StillList downloads={failedDownloads} />
        </ExampleCase>
        <ExampleCase api={copy.missingApi} name={copy.missingName} span="half">
          <StillList downloads={missingDownloads} />
        </ExampleCase>
        <ExampleCase api={copy.unknownApi} name={copy.unknownName} span="half">
          <StillList downloads={[photos]} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.spaceNote} title={copy.spaceTitle}>
        <ExampleCase api={copy.fitsApi} name={copy.fitsName} span="half">
          <StillList downloads={doneDownloads} freeBytes={3_400_000_000} />
        </ExampleCase>
        <ExampleCase api={copy.shortApi} name={copy.shortName} span="half">
          <StillList downloads={[guide, film]} freeBytes={300_000_000} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.edgeNote} title={copy.edgeTitle}>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <StillList downloads={[]} />
        </ExampleCase>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <StillList downloads={chapters} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

type StillListProps = Pick<
  ComponentProps<typeof DownloadList>,
  'downloads' | 'freeBytes'
>

// The buttons are there to be seen. The example at the top answers them.
function StillList(props: StillListProps) {
  return (
    <DownloadList
      {...props}
      entrance="none"
      onContinue={doNothing}
      onPause={doNothing}
      onRemove={doNothing}
      onRetry={doNothing}
    />
  )
}

function doNothing() {}
