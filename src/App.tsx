import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { PovWorkspaceBar } from './components/PovWorkspaceBar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './components/HomePage';
import { MenuPage } from './components/MenuPage';
import { BundlesPage } from './components/BundlesPage';
import { MoodMakerPage } from './components/MoodMakerPage';
import { LatteArtStudioPage } from './components/LatteArtStudioPage';
import { EventArtPage } from './components/EventArtPage';
import { LoyaltyPage } from './components/LoyaltyPage';
import { AboutSustainabilityPage } from './components/AboutSustainabilityPage';
import { BusinessInsightsHub } from './components/BusinessInsightsHub';
import { AdminOperationsPage } from './components/AdminOperationsPage';
import { AccountingDashboardPage } from './components/AccountingDashboardPage';
import { BusinessFinancePage } from './components/BusinessFinancePage';
import { PersonalFinancePage } from './components/PersonalFinancePage';
import { ContactFaqPage } from './components/ContactFaqPage';
import { FloatingSocialBar } from './components/FloatingSocialBar';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SellerPinGate } from './components/SellerPinGate';

const AppShell: React.FC = () => {
  const { currentPage } = useStore();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'menu':
        return <MenuPage />;
      case 'bundles':
        return <BundlesPage />;
      case 'mood-maker':
        return <MoodMakerPage />;
      case 'latte-art':
        return <LatteArtStudioPage />;
      case 'event-art':
        return <EventArtPage />;
      case 'loyalty':
        return <LoyaltyPage />;
      case 'about':
        return <AboutSustainabilityPage mode="about" />;
      case 'sustainability':
        return <AboutSustainabilityPage mode="sustainability" />;
      case 'business-insights':
        return (
          <SellerPinGate>
            <BusinessInsightsHub />
          </SellerPinGate>
        );
      case 'admin':
        return (
          <SellerPinGate>
            <AdminOperationsPage />
          </SellerPinGate>
        );
      case 'accounting':
        return (
          <SellerPinGate>
            <AccountingDashboardPage />
          </SellerPinGate>
        );
      case 'business-finance':
        return (
          <SellerPinGate>
            <BusinessFinancePage />
          </SellerPinGate>
        );
      case 'personal-finance':
        return (
          <SellerPinGate>
            <PersonalFinancePage />
          </SellerPinGate>
        );
      case 'contact':
        return <ContactFaqPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF4EE] text-[#2A1215] dark:bg-[#15090B] dark:text-[#F5EBE2] transition-colors">
      <Navbar />
      <PovWorkspaceBar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />
      <FloatingSocialBar />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
