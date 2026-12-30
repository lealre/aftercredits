import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
// Self-hosted (bundled) fonts: no request leaves the site.
import "@fontsource-variable/inter";
import "@fontsource-variable/fraunces";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
