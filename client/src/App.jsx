import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext.jsx';
import { RequireRole } from './auth/RequireRole.jsx';
import { Loading } from './components/DataStates.jsx';
import { AppLayout } from './layouts/AppLayout.jsx';
import { ApplicantHome } from './pages/ApplicantHome.jsx';
import { ApplicationReviewPage } from './pages/ApplicationReviewPage.jsx';
import { ApplyPage } from './pages/ApplyPage.jsx';
import { CampaignPage } from './pages/CampaignPage.jsx';
import { ExecutiveHome } from './pages/ExecutiveHome.jsx';
import { InterviewerHome } from './pages/InterviewerHome.jsx';
import { InterviewPage } from './pages/InterviewPage.jsx';
import { InterviewSetupPage } from './pages/InterviewSetupPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { ManageCampaignPage } from './pages/ManageCampaignPage.jsx';
import { MyApplicationPage } from './pages/MyApplicationPage.jsx';
import { MyApplicationsPage } from './pages/MyApplicationsPage.jsx';
import { MyInterviewsPage } from './pages/MyInterviewsPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { NotificationsPage } from './pages/NotificationsPage.jsx';
import { ResultsPage } from './pages/ResultsPage.jsx';
import { ReviewDrawer } from './pages/review/ReviewDrawer.jsx';
import { SchedulePage } from './pages/SchedulePage.jsx';

// Only under `npm run dev`; the build contains neither the route nor the file.
const ComponentsPreview = import.meta.env.DEV
  ? lazy(() => import('./pages/dev/ComponentsPreview.jsx'))
  : null;

/**
 * Every address of the app. Three areas, one per role, each behind its guard; the public
 * campaign and sign-in in front of them. Every screen of the main flow, C1 to C11, is built.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<CampaignPage />} />
            <Route path="login" element={<LoginPage />} />

            <Route path="executive" element={<RequireRole roles={['executive']} />}>
              <Route index element={<ExecutiveHome />} />
              <Route path="campaign" element={<ManageCampaignPage />} />
              <Route path="interview-setup" element={<InterviewSetupPage />} />
              {/* The list stays on screen while one application is open beside it: the detail is a child route. */}
              <Route path="applications" element={<ApplicationReviewPage />}>
                <Route path=":applicationId" element={<ReviewDrawer />} />
              </Route>
              <Route path="schedule" element={<SchedulePage />} />
              <Route path="results" element={<ResultsPage />} />
            </Route>

            <Route path="applicant" element={<RequireRole roles={['applicant']} />}>
              <Route index element={<ApplicantHome />} />
              <Route path="apply/:positionId" element={<ApplyPage />} />
              <Route path="applications" element={<MyApplicationsPage />} />
              <Route path="applications/:applicationId" element={<MyApplicationPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>

            <Route path="interviewer" element={<RequireRole roles={['interviewer']} />}>
              <Route index element={<InterviewerHome />} />
              <Route path="interviews" element={<MyInterviewsPage />} />
              <Route path="interviews/:applicationId" element={<InterviewPage />} />
            </Route>

            {ComponentsPreview ? (
              <Route
                path="dev/components"
                element={
                  <Suspense fallback={<Loading />}>
                    <ComponentsPreview />
                  </Suspense>
                }
              />
            ) : null}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
