import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import LandingPage from "./pages/LandingPage";
import TexasMapPage from "./pages/TexasMapPage";
import AIConsolePage from "./pages/AIConsolePage";
import AnalyticsPage from "./pages/AnalyticsPage";
import InvestorsPage from "./pages/InvestorsPage";
import BuildersPage from "./pages/BuildersPage";
import PermitTrackingPage from "./pages/PermitTrackingPage";
import ZoningAnalysisPage from "./pages/ZoningAnalysisPage";
import OpportunityFinderPage from "./pages/OpportunityFinderPage";
import AboutPage from "./pages/AboutPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import ContactPage from "./pages/ContactPage";
import DataSourcesPage from "./pages/DataSourcesPage";
import ParcelDetailPage from "./pages/ParcelDetailPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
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
            <Route path="/builders/permits" element={<PermitTrackingPage />} />
            <Route path="/builders/zoning" element={<ZoningAnalysisPage />} />
            <Route path="/builders/opportunities" element={<OpportunityFinderPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/data-sources" element={<DataSourcesPage />} />
            <Route path="/parcel/:parcelId" element={<ParcelDetailPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
