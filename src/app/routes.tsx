import { redirect } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { CheckEmailPage } from '@/features/account/CheckEmailPage';
import { CreateAccountPage } from '@/features/account/CreateAccountPage';
import { ForgotPasswordPage } from '@/features/account/ForgotPasswordPage';
import { LogInPage } from '@/features/account/LogInPage';
import { PasswordChangedPage } from '@/features/account/PasswordChangedPage';
import { ResetPasswordPage } from '@/features/account/ResetPasswordPage';
import { SignUpPage } from '@/features/account/SignUpPage';
import { FaqPage } from '@/features/settings/FaqPage';
import { LanguagePage } from '@/features/settings/LanguagePage';
import { PersonalInfoPage } from '@/features/settings/PersonalInfoPage';
import { PermissionsPage } from '@/features/settings/PermissionsPage';
import { PrivacyPage } from '@/features/settings/PrivacyPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { TellFriendsPage } from '@/features/settings/TellFriendsPage';
import { TermsPage } from '@/features/settings/TermsPage';
import { ActivityPage } from '@/features/hub/ActivityPage';
import { BlogPostPage } from '@/features/hub/BlogPostPage';
import { HubPage } from '@/features/hub/HubPage';
import { PostPage } from '@/features/hub/PostPage';
import { SharePage } from '@/features/hub/SharePage';
import { getBlogPost } from '@/data/hub';
import { ConditionPage } from '@/features/diagnoses/ConditionPage';
import { DiagnoseLibraryPage } from '@/features/diagnoses/DiagnoseLibraryPage';
import { conditionTitle, getCondition } from '@/data/leafConditions';
import { AiPage } from '@/features/ai/AiPage';
import { LightMeterPage } from '@/features/care-tools/light/LightMeterPage';
import { WaterCalculatorPage } from '@/features/care-tools/water/WaterCalculatorPage';
import { ScannedPlantPage } from '@/features/garden/ScannedPlantPage';
import { GardenPage } from '@/features/garden/GardenPage';
import { NewReminderPage } from '@/features/reminders/NewReminderPage';
import { RemindersPage } from '@/features/reminders/RemindersPage';
import { HistoryPage } from '@/features/history/HistoryPage';
import { HomePage } from '@/features/home/HomePage';
import { getMushroom } from '@/data/mushrooms';
import { MushroomPage } from '@/features/mushrooms/MushroomPage';
import { getCategory } from '@/data/categories';
import { getPlant } from '@/data/plants';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { PlantPage } from '@/features/plants/PlantPage';
import { ResultPage } from '@/features/scan/result/ResultPage';
import { ScanPage } from '@/features/scan/ScanPage';
import { CategoriesPage } from '@/features/search/CategoriesPage';
import { CategoryPage } from '@/features/search/CategoryPage';
import { SearchPage } from '@/features/search/SearchPage';
import { hasSeenOnboarding } from '@/lib/onboarding';
import { ComponentsPage } from './pages/ComponentsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AppShell } from './shell/AppShell';
import { RootLayout } from './shell/RootLayout';
import type { RouteHandle } from './shell/useRouteAnnouncements';

const handle = (title: NonNullable<RouteHandle['title']>): RouteHandle => ({ title });

/** First visit on this device: show onboarding before Home. */
function homeLoader() {
  return hasSeenOnboarding() ? null : redirect('/welcome/1');
}

/**
 * App routes. Tab screens live inside the shell (tab bar at the bottom);
 * the camera, onboarding and the /components review page are full-screen.
 */
export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, loader: homeLoader, element: <HomePage />, handle: handle('Home') },
          { path: 'hub', element: <HubPage />, handle: handle('Hub') },
          { path: 'garden', element: <GardenPage />, handle: handle('Garden') },
          { path: 'ai', element: <AiPage />, handle: handle('AI Bot') },
          {
            path: 'tools/water',
            element: <WaterCalculatorPage />,
            handle: handle('Water Calculator'),
          },
          { path: '*', element: <NotFoundPage />, handle: handle('Page not found') },
        ],
      },
      // Screens a tab leads to: the same page frame, without the tab bar, as in their frames.
      {
        element: <AppShell tabBar={false} />,
        children: [
          { path: 'search', element: <SearchPage />, handle: handle('Search') },
          { path: 'categories', element: <CategoriesPage />, handle: handle('Categories') },
          {
            path: 'categories/:id',
            element: <CategoryPage />,
            handle: handle(({ id }) => getCategory(id ?? '')?.name ?? 'Category not found'),
          },
          { path: 'reminders', element: <RemindersPage />, handle: handle('Reminders') },
          { path: 'reminders/new', element: <NewReminderPage />, handle: handle('Set Reminder') },
          {
            path: 'tools/light',
            element: <LightMeterPage />,
            handle: { ...handle('Light Meter'), camera: true },
          },
        ],
      },
      // Full-screen camera: no tab bar, as in Scan_identify_plant.
      { path: 'scan', element: <ScanPage />, handle: { ...handle('Scan'), camera: true } },
      { path: 'scan/result', element: <ResultPage />, handle: handle('Scan Result') },
      { path: 'history', element: <HistoryPage />, handle: handle('Scan History') },
      // Plant Page: full screen like the results, reached from results, search and Garden.
      {
        path: 'plants/:id',
        element: <PlantPage />,
        handle: handle(({ id }) => getPlant(id ?? '')?.commonName ?? 'Plant not found'),
      },
      // A scanned plant without notes, kept in the Garden.
      {
        path: 'garden/scans/:name',
        element: <ScannedPlantPage />,
        handle: handle(({ name }) => name ?? 'Plant not found'),
      },
      // Mushroom Page: full screen too, reached from mushroom results.
      {
        path: 'mushrooms/:id',
        element: <MushroomPage />,
        handle: handle(({ id }) => getMushroom(id ?? '')?.commonName ?? 'Mushroom not found'),
      },
      { path: 'welcome/:step', element: <OnboardingPage />, handle: handle('Welcome') },
      // The demo account: full screen, as in the Sign up and Log in frames.
      { path: 'account', element: <SignUpPage />, handle: handle('Sign up') },
      { path: 'account/create', element: <CreateAccountPage />, handle: handle('Create account') },
      { path: 'account/log-in', element: <LogInPage />, handle: handle('Log in') },
      {
        path: 'account/forgot',
        element: <ForgotPasswordPage />,
        handle: handle('Forgot password'),
      },
      { path: 'account/code', element: <CheckEmailPage />, handle: handle('Check your email') },
      { path: 'account/reset', element: <ResetPasswordPage />, handle: handle('Reset password') },
      {
        path: 'account/changed',
        element: <PasswordChangedPage />,
        handle: handle('Password changed'),
      },
      // Diagnose library: full screen, as in Diagnose define.
      { path: 'diagnoses', element: <DiagnoseLibraryPage />, handle: handle('Diagnose') },
      {
        path: 'diagnoses/:id',
        element: <ConditionPage />,
        handle: handle(({ id }) => {
          const condition = getCondition(id ?? '');
          return condition ? conditionTitle(condition) : 'Problem not found';
        }),
      },
      // Hub pages: full screen, as in Hub_Post and Hub_Share Post.
      { path: 'hub/share', element: <SharePage />, handle: handle('Share') },
      { path: 'hub/posts/:id', element: <PostPage />, handle: handle('Post') },
      {
        path: 'hub/blog/:id',
        element: <BlogPostPage />,
        handle: handle(({ id }) => getBlogPost(id ?? '')?.title ?? 'Blog post not found'),
      },
      {
        path: 'hub/activity/:kind',
        element: <ActivityPage />,
        handle: handle(({ kind }) =>
          kind === 'mine'
            ? 'My Posts'
            : kind === 'liked'
              ? 'Liked'
              : kind === 'saved'
                ? 'Saved'
                : 'Activity',
        ),
      },
      // Profile and settings: full screen, as in the settings frame.
      { path: 'settings', element: <SettingsPage />, handle: handle('Settings') },
      {
        path: 'settings/personal',
        element: <PersonalInfoPage />,
        handle: handle('Personal Information'),
      },
      { path: 'settings/language', element: <LanguagePage />, handle: handle('Select Language') },
      {
        path: 'settings/tell-friends',
        element: <TellFriendsPage />,
        handle: handle('Tell Friends'),
      },
      { path: 'settings/permissions', element: <PermissionsPage />, handle: handle('Permissions') },
      { path: 'settings/faq', element: <FaqPage />, handle: handle('FAQ') },
      { path: 'settings/terms', element: <TermsPage />, handle: handle('Terms of Service') },
      { path: 'settings/privacy', element: <PrivacyPage />, handle: handle('Privacy Policy') },
      { path: 'components', element: <ComponentsPage />, handle: handle('Components') },
    ],
  },
];
