import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HourlyRateMaster } from './features/settings/HourlyRateMaster';
import { QuoteBuilder } from './features/quote/components/QuoteBuilder';
import { QuoteList } from './features/quote/components/QuoteList';
import { GrowthDashboard } from './features/dashboard/components/GrowthDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/quotes" replace />} />
          <Route path="quotes" element={<QuoteList />} />
          <Route path="quote/new" element={<QuoteBuilder />} />
          <Route path="quote/edit/:id" element={<QuoteBuilder />} />
          <Route path="growth" element={<GrowthDashboard />} />
          <Route path="settings" element={<HourlyRateMaster />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
