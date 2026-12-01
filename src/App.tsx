import React from "react";
import { BrowserRouter } from "react-router";
import { VesselProvider } from "@/context/VesselContext";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import { AppShell } from "@/components/shell/AppShell";
import { GlobalErrorBoundary } from "@/components/shell/GlobalErrorBoundary";
import { AppRoutes } from "@/router";

export function App() {
  return (
    <GlobalErrorBoundary>
      <BrowserRouter>
        <VesselProvider>
          <PwaRegister />
          <AppShell>
            <AppRoutes />
          </AppShell>
        </VesselProvider>
      </BrowserRouter>
    </GlobalErrorBoundary>
  );
}

export default App;
