import { MarketingLandingPages } from 'base-native/marketing-landing-pages'

import copy from '@/copy/marketing-landing-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MarketingLandingPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.previewNote} title={copy.previewTitle}>
        <SampleCase
          api={copy.softwareLaunchApi}
          name={copy.softwareLaunchName}
          span="full"
        >
          <MarketingLandingPages variant="softwareLaunch" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.teamDashboardApi}
          name={copy.teamDashboardName}
          span="full"
        >
          <MarketingLandingPages variant="teamDashboard" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.studioAgencyApi}
          name={copy.studioAgencyName}
          span="full"
        >
          <MarketingLandingPages variant="studioAgency" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.developerPlatformApi}
          name={copy.developerPlatformName}
          span="full"
        >
          <MarketingLandingPages variant="developerPlatform" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.learningCourseApi}
          name={copy.learningCourseName}
          span="full"
        >
          <MarketingLandingPages variant="learningCourse" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.marketplaceApi}
          name={copy.marketplaceName}
          span="full"
        >
          <MarketingLandingPages variant="marketplace" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.healthcareApi}
          name={copy.healthcareName}
          span="full"
        >
          <MarketingLandingPages variant="healthcare" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.mobileApplicationApi}
          name={copy.mobileApplicationName}
          span="full"
        >
          <MarketingLandingPages variant="mobileApplication" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.eventsConferenceApi}
          name={copy.eventsConferenceName}
          span="full"
        >
          <MarketingLandingPages variant="eventsConference" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.financeServiceApi}
          name={copy.financeServiceName}
          span="full"
        >
          <MarketingLandingPages variant="financeService" words={copy} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.brandGroupNote} title={copy.brandGroupTitle}>
        <SampleCase
          api={copy.brandProductApi}
          name={copy.brandProductName}
          span="full"
        >
          <MarketingLandingPages variant="brandProduct" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandAnalyticsApi}
          name={copy.brandAnalyticsName}
          span="full"
        >
          <MarketingLandingPages variant="brandAnalytics" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandStudioApi}
          name={copy.brandStudioName}
          span="full"
        >
          <MarketingLandingPages variant="brandStudio" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandDeveloperApi}
          name={copy.brandDeveloperName}
          span="full"
        >
          <MarketingLandingPages variant="brandDeveloper" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandLearningApi}
          name={copy.brandLearningName}
          span="full"
        >
          <MarketingLandingPages variant="brandLearning" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandMarketApi}
          name={copy.brandMarketName}
          span="full"
        >
          <MarketingLandingPages variant="brandMarket" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandHealthApi}
          name={copy.brandHealthName}
          span="full"
        >
          <MarketingLandingPages variant="brandHealth" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandMobileApi}
          name={copy.brandMobileName}
          span="full"
        >
          <MarketingLandingPages variant="brandMobile" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandEventsApi}
          name={copy.brandEventsName}
          span="full"
        >
          <MarketingLandingPages variant="brandEvents" words={copy} />
        </SampleCase>

        <SampleCase
          api={copy.brandFinanceApi}
          name={copy.brandFinanceName}
          span="full"
        >
          <MarketingLandingPages variant="brandFinance" words={copy} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
