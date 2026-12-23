import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Applications from "./pages/Applications";
import CalendarPage from "./pages/Calendar";
import Analytics from "./pages/Analytics";
import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import Settings from "./pages/Settings";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3200,
            style: {
              background: "#0F172A",
              color: "#F8FAFC",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: "10px",
              fontSize: "13px",
              boxShadow: "0 14px 30px -10px rgba(15, 23, 42, 0.35)",
              padding: "10px 14px"
            },
            success: {
              iconTheme: {
                primary: "#10B981",
                secondary: "#0F172A"
              }
            },
            error: {
              iconTheme: {
                primary: "#FB7185",
                secondary: "#0F172A"
              }
            }
          }}
        />

        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/register" element={<Auth />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="applications" element={<Applications />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="analyzer" element={<ResumeAnalyzer />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
