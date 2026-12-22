import Landing from "./pages/Landing";
import AppShell from "./pages/AppShell";

/**
 * Routing Fase 1 yang sengaja ramping (tanpa react-router):
 * - "/"          -> landing redesign
 * - "/app[/...]" -> shell app (placeholder Fase 2)
 * SPA fallback untuk /app/* diatur public/_redirects di Cloudflare Pages.
 */
export default function App() {
  const path = window.location.pathname;
  if (path === "/app" || path.startsWith("/app/")) {
    const page = path.split("/")[2] ?? "generator";
    return <AppShell initialPage={page} />;
  }
  return <Landing />;
}
