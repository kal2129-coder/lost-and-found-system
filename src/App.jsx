import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ClaimItem from "./pages/ClaimItem";
import ClaimManagement from "./pages/ClaimManagement";
import Notifications from "./pages/Notifications";
import SystemReports from "./pages/SystemReports";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/claim/:id" element={<ClaimItem />} />
        <Route path="/claims" element={<ClaimManagement />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/system-reports" element={<SystemReports />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
