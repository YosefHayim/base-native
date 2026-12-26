import { ApprovalCard } from 'base-native/approval-card'

import copy from '@/copy/approval-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ApprovalCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.riskNote} title={copy.riskTitle}>
        <SampleCase api={copy.lowApi} name={copy.lowName} span="half">
          <ApprovalCard
            changes={copy.lowChanges}
            risk="low"
            title={copy.lowCardTitle}
          />
        </SampleCase>

        <SampleCase api={copy.highApi} name={copy.highName} span="half">
          <ApprovalCard
            changes={copy.highChanges}
            risk="high"
            riskLabel={copy.highRisk}
            title={copy.highCardTitle}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.answerNote} title={copy.answerTitle}>
        <SampleCase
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
        </SampleCase>

        <SampleCase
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
        </SampleCase>

        <SampleCase api={copy.expiredApi} name={copy.expiredName} span="third">
          <ApprovalCard
            changes={copy.answerChanges}
            defaultValue="expired"
            timeLabel={copy.expiredTime}
            title={copy.answerCardTitle}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
