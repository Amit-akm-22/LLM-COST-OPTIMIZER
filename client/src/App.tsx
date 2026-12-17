import { Loader2 } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import { WorkloadProvider } from './context/WorkloadContext';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OptimizerPage } from './pages/OptimizerPage';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ResultsPage = lazy(() =>
  import('./pages/ResultsPage').then((m) => ({ default: m.ResultsPage })),
);
const PublicReportPage = lazy(() =>
  import('./pages/PublicReportPage').then((m) => ({ default: m.PublicReportPage })),
);
const PricingMethodologyPage = lazy(() =>
  import('./pages/PricingMethodologyPage').then((m) => ({
    default: m.PricingMethodologyPage,
  })),
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm font-medium text-[#64748B] dark:bg-[#090D16] dark:text-[#94A3B8]">
      <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#2563EB] dark:text-blue-400" aria-hidden="true" />
      Loading view...
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <WorkloadProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteLoadingFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/optimize" element={<OptimizerPage />} />
                <Route path="/pricing" element={<PricingMethodologyPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/report/:publicId" element={<PublicReportPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </WorkloadProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
