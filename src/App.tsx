import React from 'react';
import { ToastContainer } from './components/ui/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import { AssetDetailPage } from './pages/AssetDetailPage';
import { AssetFormPage } from './pages/AssetFormPage';
import { AssetsPage } from './pages/AssetsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExportPdfPage } from './pages/ExportPdfPage';
import { FindingDetailPage } from './pages/FindingDetailPage';
import { FindingsPage } from './pages/FindingsPage';
import { LoginPage } from './pages/LoginPage';
import { MaintenanceDetailPage } from './pages/MaintenanceDetailPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { MyReportsPage } from './pages/MyReportsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ReportCreatePage } from './pages/ReportCreatePage';
import { ReportDetailPage } from './pages/ReportDetailPage';
import { ReportsPage } from './pages/ReportsPage';
import { ScanQrPage } from './pages/ScanQrPage';

const AppRouter: React.FC = () => {
  const { currentUser, route } = useApp();

  if (!currentUser || route.page === 'login') {
    return <LoginPage />;
  }

  switch (route.page) {
    case 'dashboard':
      return <DashboardPage />;
    case 'assets':
      return <AssetsPage />;
    case 'asset-detail':
      return <AssetDetailPage assetId={route.assetId} />;
    case 'asset-form':
      return <AssetFormPage assetId={route.assetId} />;
    case 'scan-qr':
      return <ScanQrPage />;
    case 'report-create':
      return <ReportCreatePage assetId={route.assetId} />;
    case 'reports':
      return <ReportsPage />;
    case 'my-reports':
      return <MyReportsPage />;
    case 'report-detail':
      return <ReportDetailPage reportId={route.reportId} />;
    case 'findings':
      return <FindingsPage />;
    case 'finding-detail':
      return <FindingDetailPage findingId={route.findingId} />;
    case 'maintenance':
      return <MaintenancePage />;
    case 'maintenance-detail':
      return <MaintenanceDetailPage maintenanceId={route.maintenanceId} />;
    case 'notifications':
      return <NotificationsPage />;
    case 'export-pdf':
      return <ExportPdfPage />;
    default:
      return <DashboardPage />;
  }
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
      <ToastContainer />
    </AppProvider>
  );
}

export default App;
