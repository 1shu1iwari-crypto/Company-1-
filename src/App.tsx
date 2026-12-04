import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from "react-router-dom";
import { ClinicProvider } from "@/context/ClinicContext";
import ClientHome from "./pages/client/ClientHome";
import PatientLogin from "./pages/client/PatientLogin";
import PatientPortal from "./pages/client/PatientPortal";
import DoctorLanding from "./pages/doctor/DoctorLanding";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";

function LegacyAuthRedirect() {
  const [params] = useSearchParams();
  if (params.get("role") === "doctor") {
    return <Navigate to="/doctor" replace />;
  }
  return <Navigate to="/login" replace />;
}

const App = () => (
  <TooltipProvider>
    <ClinicProvider>
      <Toaster />
      <Sonner richColors position="top-right" />
      <BrowserRouter>
        <Routes>
          {/* Site 1: Client / Patient Website */}
          <Route path="/" element={<ClientHome />} />
          <Route path="/login" element={<PatientLogin />} />
          <Route path="/patient" element={<PatientPortal />} />

          {/* Site 2: Doctor Landing Page & Clinical Workspace */}
          <Route path="/doctor" element={<DoctorLanding />} />
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />

          {/* Legacy fallback */}
          <Route path="/auth" element={<LegacyAuthRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ClinicProvider>
  </TooltipProvider>
);

export default App;
