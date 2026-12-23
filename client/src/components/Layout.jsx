import { useState, useCallback } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import AddEditJobModal from "./AddEditJobModal";
import api from "../services/api";
import toast from "react-hot-toast";

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState("Applied");

  const openAddJob = useCallback((status = "Applied") => {
    setDefaultStatus(typeof status === "string" ? status : "Applied");
    setIsAddModalOpen(true);
  }, []);

  const handleCreateJob = async (jobData) => {
    try {
      await api.post("/jobs", jobData);
      toast.success("Application added");
      setIsAddModalOpen(false);
      window.dispatchEvent(new CustomEvent("job-updated"));
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to add application");
      throw err;
    }
  };

  return (
    <div
      className="min-h-screen flex"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 lg:pl-60">
        <Header
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenAddJob={openAddJob}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 max-w-[1360px] w-full mx-auto">
          <Outlet context={{ onOpenAddJob: openAddJob }} />
        </main>
      </div>

      <AddEditJobModal
        key={`global-add-${isAddModalOpen ? defaultStatus : "closed"}`}
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleCreateJob}
        defaultStatus={defaultStatus}
      />
    </div>
  );
};

export default Layout;
