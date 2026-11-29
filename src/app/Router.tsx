import { BrowserRouter, Routes, Route } from 'react-router';
import { AuthProvider } from '@/features/auth';
import { SchoolProvider } from '@/features/schools';
import { FacilityProvider } from '@/features/facilities';
import { InspectionProvider } from '@/features/inspections';
import { MaintenanceProvider, MaintenancePage } from '@/features/maintenance';
import { AppLayout } from '@/components/layout';
import { LandingPage } from './LandingPage';
import { DashboardPage } from './DashboardPage';
import { PreviewPage } from './PreviewPage';
import { PlaceholderPage } from './PlaceholderPage';
import { SignInPage, SignUpPage } from '@/features/auth';
import { SchoolsPage } from '@/features/schools';
import { FacilitiesPage } from '@/features/facilities';
import { InspectionsPage } from '@/features/inspections';

export function AppRouter() {
  return (
    <AuthProvider>
      <SchoolProvider>
        <FacilityProvider>
          <InspectionProvider>
            <MaintenanceProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public landing page */}
                  <Route index element={<LandingPage />} />

                  {/* Authentication & Onboarding pages */}
                  <Route path="/signin" element={<SignInPage />} />
                  <Route path="/get-started" element={<SignUpPage />} />

                  {/* Role-Adaptive App Console routes */}
                  <Route element={<AppLayout />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/schools" element={<SchoolsPage />} />
                    <Route path="/facilities" element={<FacilitiesPage />} />
                    <Route path="/inspections" element={<InspectionsPage />} />
                    <Route path="/maintenance" element={<MaintenancePage />} />
                    <Route path="/work" element={<MaintenancePage dedicatedStaffWorkspace />} />
                    <Route
                      path="/impact"
                      element={
                        <PlaceholderPage
                          title="Impact & Analytics"
                          description="Analyse WASH facility functional rates, inspection coverage and turnaround time."
                        />
                      }
                    />
                    <Route
                      path="/settings"
                      element={
                        <PlaceholderPage
                          title="Account & Preferences"
                          description="Configure campus profiles, notification alerts and team member access."
                        />
                      }
                    />
                    <Route path="/preview" element={<PreviewPage />} />
                  </Route>

                  {/* Catch-all */}
                  <Route
                    path="*"
                    element={
                      <PlaceholderPage
                        title="Page Not Found"
                        description="The requested route does not exist."
                      />
                    }
                  />
                </Routes>
              </BrowserRouter>
            </MaintenanceProvider>
          </InspectionProvider>
        </FacilityProvider>
      </SchoolProvider>
    </AuthProvider>
  );
}
