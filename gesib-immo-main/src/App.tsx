import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { SpeedInsights } from '@vercel/speed-insights/react';

// Pages publiques
import Index from "./pages/Index";
import About from "./pages/About";
import PropertiesPage from "./pages/PropertiesPage";
import PropertyDetails from "./pages/PropertyDetails";
import ServicesPage from "./pages/ServicesPage";
import NotFound from "./pages/NotFound";

// Pages d'authentification
import { AdminAuth } from "./pages/AdminAuth";

// Pages admin
import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminProperties } from "./pages/admin/AdminProperties";
import { AdminLeads } from "./pages/admin/AdminLeads";
import { AdminUsers } from "./pages/admin/AdminUsers";
import { AdminSettings } from "./pages/admin/AdminSettings";

import AdminPortfolio from "./pages/admin/AdminPortfolio";
import AdminVehicles from "./pages/admin/AdminVehicles";
import VehiclesPage from "./pages/VehiclesPage";
import VehicleDetails from "./pages/VehicleDetails";
import PortfolioImmo from "./pages/portfolio/PortfolioImmo";
import PortfolioCleaning from "./pages/portfolio/PortfolioCleaning";
import PortfolioTransport from "./pages/portfolio/PortfolioTransport";
import PortfolioVoyage from "./pages/portfolio/PortfolioVoyage";
import PortfolioDetails from "./pages/portfolio/PortfolioDetails";
import { Navigate } from "react-router-dom";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Routes publiques */}
            <Route path="/" element={<Index />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/biens" element={<Navigate to="/biens/immobilier" replace />} />
            <Route path="/biens/immobilier" element={<PropertiesPage />} />
            <Route path="/biens/immobilier/:id" element={<PropertyDetails />} />
            <Route path="/biens/automobiles" element={<VehiclesPage />} />
            <Route path="/biens/automobiles/:id" element={<VehicleDetails />} />
            <Route path="/biens/:id" element={<PropertyDetails />} />
            
            {/* Routes Portfolio */}
            <Route path="/portfolio/immobilier" element={<PortfolioImmo />} />
            <Route path="/portfolio/nettoyage" element={<PortfolioCleaning />} />
            <Route path="/portfolio/transport" element={<PortfolioTransport />} />
            <Route path="/portfolio/voyage" element={<PortfolioVoyage />} />
            <Route path="/portfolio/:category/:id" element={<PortfolioDetails />} />
            
            {/* Route d'authentification */}
            <Route path="/secure200-login" element={<AdminAuth />} />
            
            {/* Routes admin protégées */}
            <Route path="/secure200" element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="properties" element={<AdminProperties />} />
                <Route path="vehicles" element={<AdminVehicles />} />
                <Route path="portfolio" element={<AdminPortfolio />} />
                <Route path="leads" element={<AdminLeads />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
            </Route>
            
            {/* Route 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          
          <Toaster />
          <SpeedInsights />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
