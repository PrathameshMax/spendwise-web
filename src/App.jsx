import { BrowserRouter, Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import RequireSignIn from './components/RequireSignIn.jsx';
import BudgetsPage from './pages/BudgetsPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import { SessionProvider } from './session.jsx';

// URL -> page. Layout wraps every page; RequireSignIn wraps the ones that need a signed-in user.
export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route element={<RequireSignIn />}>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="transactions" element={<TransactionsPage />} />
              <Route path="budgets" element={<BudgetsPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  );
}
