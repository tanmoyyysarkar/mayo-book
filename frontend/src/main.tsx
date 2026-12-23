import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./global.css";
import App from "./App.tsx";

// Mount the React app into <div id="root"> from index.html.
createRoot(document.getElementById("root")!).render(
  // StrictMode adds extra dev-time checks without changing production behaviour.
  <StrictMode>
    <App />
  </StrictMode>,
);
