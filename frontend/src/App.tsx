import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Dashboard } from "@/pages/Dashboard";
import { Validate } from "@/pages/Validate";
import { Result } from "@/pages/Result";
import { Discussion } from "@/pages/Discussion";
import { Analytics } from "@/pages/Analytics";
import { History } from "@/pages/History";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 10_000, retry: 1 },
  },
});

const BASE = "/startup";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path={`${BASE}/`} element={<Dashboard />} />
            <Route path={`${BASE}`} element={<Dashboard />} />
            <Route path={`${BASE}/validate`} element={<Validate />} />
            <Route path={`${BASE}/result/:id`} element={<Result />} />
            <Route path={`${BASE}/discussion/:id`} element={<Discussion />} />
            <Route path={`${BASE}/discussion`} element={<Discussion />} />
            <Route path={`${BASE}/analytics/:id`} element={<Analytics />} />
            <Route path={`${BASE}/analytics`} element={<Analytics />} />
            <Route path={`${BASE}/history`} element={<History />} />
            <Route path="*" element={<Navigate to={`${BASE}/`} replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
