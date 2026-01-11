import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import TexasMapPage from "./pages/TexasMapPage";
import AIConsolePage from "./pages/AIConsolePage";
import AnalyticsPage from "./pages/AnalyticsPage";
import InvestorsPage from "./pages/InvestorsPage";
import BuildersPage from "./pages/BuildersPage";
import AboutPage from "./pages/AboutPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/map" element={<TexasMapPage />} />
          <Route path="/ai-console" element={<AIConsolePage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/investors" element={<InvestorsPage />} />
          <Route path="/builders" element={<BuildersPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
