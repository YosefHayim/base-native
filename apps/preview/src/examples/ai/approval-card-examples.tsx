import { ApprovalCard } from 'touchmade/approval-card'

import copy from '@/copy/approval-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function ApprovalCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.riskNote} title={copy.riskTitle}>
        <ExampleCase api={copy.lowApi} name={copy.lowName} span="half">
          <ApprovalCard
            changes={copy.lowChanges}
            risk="low"
            title={copy.lowCardTitle}
          />
        </ExampleCase>

        <ExampleCase api={copy.highApi} name={copy.highName} span="half">
          <ApprovalCard
            changes={copy.highChanges}
            risk="high"
            riskLabel={copy.highRisk}
            title={copy.highCardTitle}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.answerNote} title={copy.answerTitle}>
        <ExampleCase
          api={copy.approvedApi}
          name={copy.approvedName}
          span="third"
        >
          <ApprovalCard
            changes={copy.answerChanges}
            defaultValue="approved"
            timeLabel={copy.approvedTime}
            title={copy.answerCardTitle}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.declinedApi}
          name={copy.declinedName}
          span="third"
        >
          <ApprovalCard
            changes={copy.answerChanges}
            defaultValue="declined"
            timeLabel={copy.approvedTime}
            title={copy.answerCardTitle}
          />
        </ExampleCase>

        <ExampleCase api={copy.expiredApi} name={copy.expiredName} span="third">
          <ApprovalCard
            changes={copy.answerChanges}
            defaultValue="expired"
            timeLabel={copy.expiredTime}
            title={copy.answerCardTitle}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
