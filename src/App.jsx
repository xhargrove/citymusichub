import AuthScreen from "./components/AuthScreen";
import ProfileIncompleteScreen from "./components/ProfileIncompleteScreen";
import { MusicTransitHub } from "./components/MusicTransitHub";
import { useAuth } from "./hooks/useAuth";

export default function App() {
  const auth = useAuth();

  if (auth.loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#0A0A0A",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#333",
          fontFamily: "'DM Mono', monospace",
          fontSize: 12,
        }}
      >
        LOADING HUB...
      </div>
    );
  }

  if (!auth.user) {
    return <AuthScreen onAuth={auth} />;
  }

  if (auth.profile) {
    return (
      <MusicTransitHub
        initialCity={auth.profile.city_id}
        user={auth.user}
        profile={auth.profile}
        onSignOut={auth.signOut}
      />
    );
  }

  if (auth.profileFetchError) {
    return (
      <ProfileIncompleteScreen
        variant="fetch_error"
        fetchErrorMessage={auth.profileFetchError}
        canRepairFromMetadata={false}
        onRetryFetch={auth.refetchProfile}
        onSignOut={auth.signOut}
      />
    );
  }

  return (
    <ProfileIncompleteScreen
      variant="missing"
      canRepairFromMetadata={auth.canRepairProfileFromMetadata}
      repairBusy={auth.repairingProfile}
      onRetryFetch={auth.refetchProfile}
      onRepairFromMetadata={() => void auth.repairProfileFromMetadata()}
      onSignOut={auth.signOut}
    />
  );
}
