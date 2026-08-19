import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider, ToastProvider } from "naytak-react-ui";
import "naytak-react-ui/index.css";
import "./index.css";
import App from "./app.jsx";

const initialMode =
  typeof localStorage !== "undefined" &&
  localStorage.getItem("naytak.theme") === "dark"
    ? "dark"
    : "light";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider primaryColor="#f97316" defaultMode={initialMode} syncRoot>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);
