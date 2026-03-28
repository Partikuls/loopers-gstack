import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import { CreatePage } from "./pages/CreatePage";
import { StemPage } from "./pages/StemPage";
import { SessionProvider } from "./hooks/useSession";

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConvexProvider client={convex}>
      <SessionProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<CreatePage />} />
            <Route path="/s/:id" element={<StemPage />} />
          </Routes>
        </BrowserRouter>
      </SessionProvider>
    </ConvexProvider>
  </StrictMode>
);
