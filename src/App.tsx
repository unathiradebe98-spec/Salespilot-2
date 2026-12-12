import { useState } from "react";
import { AuthScreen } from "./components/AuthScreen";
import { WorkspaceDashboard } from "./components/WorkspaceDashboard";
import {
  INITIAL_ACTIVITIES,
  INITIAL_AUTOMATIONS,
  INITIAL_FOLLOW_UPS,
  INITIAL_LEADS,
  INITIAL_PRODUCTS,
  INITIAL_QUOTES,
} from "./data/seed";
import type { UserProfile } from "./types/crm";

const DEMO_PROFILE: UserProfile = {
  name: "Guest preview",
  email: "demo@salespilot.co.za",
  organizationName: "Northstar Hospitality Group",
  role: "Sales Consultant",
  isDemo: true,
};

function getInitialProfile(): UserProfile | null {
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") {
      return DEMO_PROFILE;
    }
  }
  return null;
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(getInitialProfile);

  if (!profile) {
    return (
      <AuthScreen
        onAuthenticated={(p) => setProfile(p)}
        onEnterDemo={() => setProfile(DEMO_PROFILE)}
      />
    );
  }

  return (
    <WorkspaceDashboard
      profile={profile}
      initialLeads={INITIAL_LEADS}
      initialFollowUps={INITIAL_FOLLOW_UPS}
      initialActivities={INITIAL_ACTIVITIES}
      initialQuotes={INITIAL_QUOTES}
      initialProducts={INITIAL_PRODUCTS}
      initialAutomations={INITIAL_AUTOMATIONS}
      onSignOut={() => setProfile(null)}
    />
  );
}
