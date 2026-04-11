import AuthScreen from "./components/AuthScreen";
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

  if (!auth.user || !auth.profile) {
    return <AuthScreen onAuth={auth} />;
  }

  return (
    <MusicTransitHub
      initialCity={auth.profile.city_id}
      user={auth.user}
      profile={auth.profile}
      onSignOut={auth.signOut}
    />
  );
}
