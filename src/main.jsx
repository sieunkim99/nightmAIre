import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import StudioApp from "./studio/StudioApp.jsx";
import BookPreview from "./dev/BookPreview.jsx";
import PipelineLab from "./lab/PipelineLab.jsx";
import WebApp from "./webapp/WebApp.jsx";
import "./styles.css";

const q = new URLSearchParams(location.search);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {import.meta.env.DEV && q.has("book") ? <BookPreview /> : q.has("lab") ? <PipelineLab /> : q.has("app") ? <WebApp /> : q.has("studio") ? <StudioApp /> : <App />}
  </React.StrictMode>,
);
