import React, { Suspense, lazy } from "react";
import { Route, Routes } from "react-router";
import { ProfileGridSkeleton } from "@/components/matrix/ProfileGridSkeleton";
import { ChatListSkeleton } from "@/components/chat/ChatListSkeleton";
import { DiarySkeleton } from "@/components/diary/DiarySkeleton";
import { NightlifeSkeleton } from "@/components/nightlife/NightlifeSkeleton";
import { Skeleton } from "@/components/ui";

const HomePage = lazy(() => import("@/app/page"));
const RadarPage = lazy(() => import("@/app/radar/page"));
const RadarDetailPage = lazy(() => import("@/app/radar/[id]/page"));
const RadarEchoPage = lazy(() => import("@/app/radar/echo/page"));
const RadarFiltersPage = lazy(() => import("@/app/radar/filters/page"));
const RadarTravelPage = lazy(() => import("@/app/radar/travel/page"));
const RadarNewPlacePage = lazy(() => import("@/app/radar/places/new/page"));

const ChatPage = lazy(() => import("@/app/chat/page"));
const ChatRoomPage = lazy(() => import("@/app/chat/[id]/page"));
const ChatPactPage = lazy(() => import("@/app/chat/[id]/pact/page"));
const ChatBoundariesPage = lazy(() => import("@/app/chat/[id]/boundaries/page"));
const ChatEnRoutePage = lazy(() => import("@/app/chat/[id]/en-route/page"));

const NightlifePage = lazy(() => import("@/app/nightlife/page"));
const NightlifeDetailPage = lazy(() => import("@/app/nightlife/[id]/page"));

const DiaryPage = lazy(() => import("@/app/diary/page"));
const DiaryNewPage = lazy(() => import("@/app/diary/new/page"));
const DiaryDetailPage = lazy(() => import("@/app/diary/[id]/page"));
const DiaryExposurePage = lazy(() => import("@/app/diary/exposure/page"));

const GroupNewPage = lazy(() => import("@/app/groups/new/page"));
const GroupRoomPage = lazy(() => import("@/app/groups/[id]/page"));
const GroupInfoPage = lazy(() => import("@/app/groups/[id]/info/page"));

const AccountPage = lazy(() => import("@/app/account/page"));
const AccountKinksPage = lazy(() => import("@/app/account/kinks/page"));
const AccountLogisticsPage = lazy(() => import("@/app/account/logistics/page"));
const AccountPhotosPage = lazy(() => import("@/app/account/photos/page"));
const AccountSecurityPage = lazy(() => import("@/app/account/security/page"));
const AccountSettingsPage = lazy(() => import("@/app/account/settings/page"));
const AccountTestimonialsPage = lazy(() => import("@/app/account/testimonials/page"));
const AccountViewsPage = lazy(() => import("@/app/account/views/page"));
const AccountVerifyPage = lazy(() => import("@/app/account/verify/page"));
const AccountVibePage = lazy(() => import("@/app/account/vibe/page"));

const SafetyPage = lazy(() => import("@/app/safety/page"));
const UpgradePage = lazy(() => import("@/app/upgrade/page"));
const AuthPage = lazy(() => import("@/app/auth/page"));
const OnboardingIntentPage = lazy(() => import("@/app/onboarding/intent/page"));
const AdminPage = lazy(() => import("@/app/admin/page"));
const PreviewPage = lazy(() => import("@/app/preview/page"));
const TermsPage = lazy(() => import("@/app/terminos/page"));
const PrivacyPage = lazy(() => import("@/app/privacidad/page"));
const NotFoundPage = lazy(() => import("@/app/not-found"));

function GenericRouteFallback() {
  return (
    <div className="px-3.5 sm:px-6 lg:px-8 py-4 max-w-[2200px] mx-auto w-full space-y-4">
      <Skeleton className="h-14 w-full rounded-2xl" />
      <Skeleton className="h-44 w-full rounded-3xl" />
    </div>
  );
}

function withSuspense(node: React.ReactNode, fallback: React.ReactNode = <GenericRouteFallback />) {
  return <Suspense fallback={fallback}>{node}</Suspense>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={withSuspense(<HomePage />, <ProfileGridSkeleton />)} />
      <Route path="/radar" element={withSuspense(<RadarPage />, <ProfileGridSkeleton />)} />
      <Route path="/radar/echo" element={withSuspense(<RadarEchoPage />)} />
      <Route path="/radar/filters" element={withSuspense(<RadarFiltersPage />)} />
      <Route path="/radar/travel" element={withSuspense(<RadarTravelPage />)} />
      <Route path="/radar/places/new" element={withSuspense(<RadarNewPlacePage />)} />
      <Route path="/radar/:id" element={withSuspense(<RadarDetailPage />)} />

      <Route path="/chat" element={withSuspense(<ChatPage />, <ChatListSkeleton />)} />
      <Route path="/chat/:id" element={withSuspense(<ChatRoomPage />, <ChatListSkeleton />)} />
      <Route path="/chat/:id/pact" element={withSuspense(<ChatPactPage />)} />
      <Route path="/chat/:id/boundaries" element={withSuspense(<ChatBoundariesPage />)} />
      <Route path="/chat/:id/en-route" element={withSuspense(<ChatEnRoutePage />)} />

      <Route path="/nightlife" element={withSuspense(<NightlifePage />, <NightlifeSkeleton />)} />
      <Route path="/nightlife/:id" element={withSuspense(<NightlifeDetailPage />)} />

      <Route path="/diary" element={withSuspense(<DiaryPage />, <DiarySkeleton />)} />
      <Route path="/diary/new" element={withSuspense(<DiaryNewPage />)} />
      <Route path="/diary/exposure" element={withSuspense(<DiaryExposurePage />)} />
      <Route path="/diary/:id" element={withSuspense(<DiaryDetailPage />)} />

      <Route path="/groups/new" element={withSuspense(<GroupNewPage />)} />
      <Route path="/groups/:id" element={withSuspense(<GroupRoomPage />)} />
      <Route path="/groups/:id/info" element={withSuspense(<GroupInfoPage />)} />

      <Route path="/account" element={withSuspense(<AccountPage />)} />
      <Route path="/account/kinks" element={withSuspense(<AccountKinksPage />)} />
      <Route path="/account/logistics" element={withSuspense(<AccountLogisticsPage />)} />
      <Route path="/account/photos" element={withSuspense(<AccountPhotosPage />)} />
      <Route path="/account/security" element={withSuspense(<AccountSecurityPage />)} />
      <Route path="/account/settings" element={withSuspense(<AccountSettingsPage />)} />
      <Route path="/account/testimonials" element={withSuspense(<AccountTestimonialsPage />)} />
      <Route path="/account/views" element={withSuspense(<AccountViewsPage />)} />
      <Route path="/account/verify" element={withSuspense(<AccountVerifyPage />)} />
      <Route path="/account/vibe" element={withSuspense(<AccountVibePage />)} />

      <Route path="/safety" element={withSuspense(<SafetyPage />)} />
      <Route path="/upgrade" element={withSuspense(<UpgradePage />)} />
      <Route path="/auth" element={withSuspense(<AuthPage />)} />
      <Route path="/onboarding/intent" element={withSuspense(<OnboardingIntentPage />)} />
      <Route path="/admin" element={withSuspense(<AdminPage />)} />
      <Route path="/admin/:tab" element={withSuspense(<AdminPage />)} />
      <Route path="/preview" element={withSuspense(<PreviewPage />)} />
      <Route path="/terminos" element={withSuspense(<TermsPage />)} />
      <Route path="/terms" element={withSuspense(<TermsPage />)} />
      <Route path="/privacidad" element={withSuspense(<PrivacyPage />)} />
      <Route path="/privacy" element={withSuspense(<PrivacyPage />)} />

      <Route path="*" element={withSuspense(<NotFoundPage />)} />
    </Routes>
  );
}
