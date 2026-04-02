import { Routes, Route, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TopBar } from "@/components/AppShell/TopBar";
import { Sidebar } from "@/components/AppShell/Sidebar";
import { InvestigationsPage } from "@/pages/InvestigationsPage";
import { WorkspacePage } from "@/pages/WorkspacePage";
import { SourcesPage } from "@/pages/SourcesPage";
import { ExportPage } from "@/pages/ExportPage";
import { useAppStore } from "@/store";
import { api } from "@/api/client";

function WorkspaceWrapper() {
  const { id } = useParams<{ id: string }>();
  const { data: inv } = useQuery({
    queryKey: ["investigation", id],
    queryFn: () => api.getInvestigation(id!),
    enabled: !!id,
  });
  return (
    <>
      <TopBar title={inv?.question} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <WorkspacePage />
        </main>
      </div>
    </>
  );
}

function DefaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden">{children}</main>
      </div>
    </>
  );
}

function App() {
  const focusMode = useAppStore((s) => s.focusMode);

  return (
    <div className="h-screen flex flex-col bg-bg-primary">
      <Routes>
        <Route
          path="/workspace/:id"
          element={
            focusMode ? (
              <>
                <TopBar />
                <main className="flex-1 overflow-hidden">
                  <WorkspacePage />
                </main>
              </>
            ) : (
              <WorkspaceWrapper />
            )
          }
        />
        <Route
          path="/"
          element={
            <DefaultLayout>
              <InvestigationsPage />
            </DefaultLayout>
          }
        />
        <Route
          path="/sources"
          element={
            <DefaultLayout>
              <SourcesPage />
            </DefaultLayout>
          }
        />
        <Route
          path="/export"
          element={
            <DefaultLayout>
              <ExportPage />
            </DefaultLayout>
          }
        />
        <Route
          path="*"
          element={
            <DefaultLayout>
              <div className="flex items-center justify-center h-full text-text-muted text-sm">
                Page coming soon
              </div>
            </DefaultLayout>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
