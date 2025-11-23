import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import PlantGrowthDashboard from "./pages/PlantGrowthDashboard";
import DiseaseDetectionDashboard from "./pages/DiseaseDetectionDashboard";
import SoilAnalysisDashboard from "./pages/SoilAnalysisDashboard";
import YieldPredictionDashboard from "./pages/YieldPredictionDashboard";
import History from "./pages/History";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/plant-growth" element={<PlantGrowthDashboard />} />
          <Route path="/disease-detection" element={<DiseaseDetectionDashboard />} />
          <Route path="/soil-analysis" element={<SoilAnalysisDashboard />} />
          <Route path="/yield-prediction" element={<YieldPredictionDashboard />} />
          <Route path="/history" element={<History />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
