import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Quotes from "./pages/Quotes";
import Configurator from "./pages/Configurator";
import Configurator2025 from "./pages/Configurator2025";
import Contracts from "./pages/Contracts";
import WorkOrders from "./pages/WorkOrders";
import Changes from "./pages/Changes";
import Rentals from "./pages/Rentals";
import Fleet from "./pages/Fleet";
import QRCodes from "./pages/QRCodes";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import Webshop from "./pages/Webshop";
import SettingsPage from "./pages/SettingsPage";
import NewBooking from "./pages/NewBooking";
import Inspection from "./pages/Inspection";
import InspectionForm from "./pages/InspectionForm";
import InspectionView from "./pages/InspectionView";
import RenterApp from "./pages/RenterApp";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/ugyfelek" element={<Customers />} />
            <Route path="/ajanlatok" element={<Quotes />} />
            <Route path="/konfigurator" element={<Configurator />} />
            <Route path="/konfigurator-2025" element={<Configurator2025 />} />
            <Route path="/szerzdesek" element={<Contracts />} />
            <Route path="/munkalapok" element={<WorkOrders />} />
            <Route path="/valtozasok" element={<Changes />} />
            <Route path="/berles" element={<Rentals />} />
            <Route path="/berles/uj" element={<NewBooking />} />
            <Route path="/atadas-atvetel" element={<Inspection />} />
            <Route path="/atadas-atvetel/uj" element={<InspectionForm />} />
            <Route path="/atadas-atvetel/:id" element={<InspectionView />} />
            <Route path="/flotta" element={<Fleet />} />
            <Route path="/qr-kodok" element={<QRCodes />} />
            <Route path="/webshop" element={<Webshop />} />
            <Route path="/raktar" element={<Inventory />} />
            <Route path="/riportok" element={<Reports />} />
            <Route path="/beallitasok" element={<SettingsPage />} />
          </Route>
          <Route path="/berlo/:vehicleId" element={<RenterApp />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
