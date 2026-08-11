import React, { useState, useEffect, useCallback } from 'react';
import { ApiService } from './services/api';
import { __setStorageShim } from './services/storage';
import { DataProvider, useData, createStorageServiceShim } from './context/DataContext';
import { User, PlantKPIs } from './types';
import { Header } from './components/Header';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { QuickActionModal } from './components/QuickActionModal';
import { AuditLogModal } from './components/AuditLogModal';
import { QrScannerModal } from './components/QrScannerModal';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { LoginPage } from './components/auth/LoginPage';
import { UserSwitchModal } from './components/auth/UserSwitchModal';

// Module Components
import { DashboardView } from './components/modules/DashboardView';
import { MachinesView } from './components/modules/MachinesView';
import { DailyHmrView } from './components/modules/DailyHmrView';
import { DailyLogsView } from './components/modules/DailyLogsView';
import { BreakdownsView } from './components/modules/BreakdownsView';
import { HoldView } from './components/modules/HoldView';
import { PmView } from './components/modules/PmView';
import { PmSettingsView } from './components/modules/PmSettingsView';
import { SparePartsView } from './components/modules/SparePartsView';
import { TrainingView } from './components/modules/TrainingView';
import { MachineIssuesView } from './components/modules/MachineIssuesView';
import { SafetyView } from './components/modules/SafetyView';
import { ReportsView } from './components/modules/ReportsView';
import { AnalyticsView } from './components/modules/AnalyticsView';
import { SettingsView } from './components/modules/SettingsView';
import { BreakdownDetailPage } from './components/modules/BreakdownDetailPage';
import { PmDetailPage } from './components/modules/PmDetailPage';

// ─────────────────────────────────────────────────────────────────────────────
// Inner app — runs inside DataProvider, has access to live D1 data
// ─────────────────────────────────────────────────────────────────────────────
function AppInner({ authSession, currentUser, onLogout, onSwitchUser }: {
  authSession: User;
  currentUser: User;
  onLogout: () => void;
  onSwitchUser: (user: User) => void;
}) {
  const data = useData();

  // Wire StorageService shim on every render so all child components get live data
  __setStorageShim(createStorageServiceShim(data));

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(null);
  const [viewingBreakdownId, setViewingBreakdownId] = useState<string | null>(null);
  const [viewingPmId, setViewingPmId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isAuditLogsOpen, setIsAuditLogsOpen] = useState(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [isSwitchUserOpen, setIsSwitchUserOpen] = useState(false);

  const kpis = data.kpis;

  const handleDataChanged = () => data.refresh();

  const handleSelectMachine360 = (machineId: string | null) => {
    setSelectedMachineId(machineId);
    setActiveTab('machines');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      
      {/* Loading bar */}
      {data.isLoading && (
        <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-sky-500 animate-pulse" />
      )}

      <Header
        currentUser={currentUser}
        onOpenSwitchUser={() => setIsSwitchUserOpen(true)}
        onLogout={onLogout}
        onOpenAuditLogs={() => setIsAuditLogsOpen(true)}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        isMobileMenuOpen={isMobileMenuOpen}
      />

      <div className="flex-1 flex overflow-hidden relative">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setViewingBreakdownId(null);
            setViewingPmId(null);
            if (tab !== 'machines') setSelectedMachineId(null);
          }}
          openBreakdownsCount={kpis.openBreakdowns}
          pmDueCount={kpis.pmDueCount + kpis.pmOverdueCount}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
        />

        <main className="flex-1 p-3 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6 pb-24 lg:pb-6">
          
          {viewingBreakdownId ? (
            <BreakdownDetailPage
              breakdownId={viewingBreakdownId}
              onBack={() => setViewingBreakdownId(null)}
              currentUser={currentUser}
              onDataChanged={handleDataChanged}
              onViewPmDetail={(pmId) => { setViewingBreakdownId(null); setViewingPmId(pmId); }}
            />
          ) : viewingPmId ? (
            <PmDetailPage
              pmId={viewingPmId}
              onBack={() => setViewingPmId(null)}
              currentUser={currentUser}
              onDataChanged={handleDataChanged}
              onViewBreakdownDetail={(bdId) => { setViewingPmId(null); setViewingBreakdownId(bdId); }}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  onNavigateTo={(tab) => { setViewingBreakdownId(null); setViewingPmId(null); setActiveTab(tab); }}
                  onSelectMachine={handleSelectMachine360}
                />
              )}
              {activeTab === 'machines' && (
                <MachinesView currentUser={currentUser} selectedMachineId={selectedMachineId} onSelectMachine={setSelectedMachineId} onDataChanged={handleDataChanged} />
              )}
              {activeTab === 'hmr' && <DailyHmrView currentUser={currentUser} onDataChanged={handleDataChanged} />}
              {activeTab === 'daily-logs' && <DailyLogsView currentUser={currentUser} onDataChanged={handleDataChanged} />}
              {activeTab === 'breakdowns' && (
                <BreakdownsView currentUser={currentUser} onDataChanged={handleDataChanged} onViewBreakdownDetail={(id) => setViewingBreakdownId(id)} />
              )}
              {activeTab === 'hold' && <HoldView currentUser={currentUser} onDataChanged={handleDataChanged} />}
              {activeTab === 'pm' && (
                <PmView currentUser={currentUser} onDataChanged={handleDataChanged} onViewPmDetail={(id) => setViewingPmId(id)} />
              )}
              {activeTab === 'pm-settings' && <PmSettingsView currentUser={currentUser} onDataChanged={handleDataChanged} />}
              {activeTab === 'spare-parts' && (
                <SparePartsView
                  currentUser={currentUser} onDataChanged={handleDataChanged}
                  onNavigateTab={(tab) => { setViewingBreakdownId(null); setViewingPmId(null); setActiveTab(tab as ActiveTab); }}
                  onViewBreakdownDetail={(id) => setViewingBreakdownId(id)}
                  onViewPmDetail={(id) => setViewingPmId(id)}
                />
              )}
              {activeTab === 'training' && <TrainingView currentUser={currentUser} onDataChanged={handleDataChanged} />}
              {activeTab === 'machine-issues' && <MachineIssuesView currentUser={currentUser} onDataChanged={handleDataChanged} />}
              {activeTab === 'safety' && <SafetyView currentUser={currentUser} onDataChanged={handleDataChanged} />}
              {activeTab === 'reports' && <ReportsView currentUser={currentUser} />}
              {activeTab === 'analytics' && <AnalyticsView />}
              {activeTab === 'settings' && <SettingsView currentUser={currentUser} onDataChanged={handleDataChanged} />}
            </>
          )}
        </main>
      </div>

      <QuickActionModal isOpen={isQuickActionOpen} onClose={() => setIsQuickActionOpen(false)} currentUser={currentUser} onDataChanged={handleDataChanged} />
      <AuditLogModal isOpen={isAuditLogsOpen} onClose={() => setIsAuditLogsOpen(false)} />
      <QrScannerModal isOpen={isQrScannerOpen} onClose={() => setIsQrScannerOpen(false)} onSelectMachine={handleSelectMachine360} />
      <AiAssistantDrawer isOpen={isAiDrawerOpen} onClose={() => setIsAiDrawerOpen(false)} />
      <UserSwitchModal
        isOpen={isSwitchUserOpen}
        onClose={() => setIsSwitchUserOpen(false)}
        currentUser={currentUser}
        onSelectUser={onSwitchUser}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Root App — handles auth gate, wraps authenticated app in DataProvider
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [authSession, setAuthSession] = useState<User | null>(() => ApiService.getAuthSession());
  const [currentUser, setCurrentUser] = useState<User | null>(authSession);

  const handleLoginSuccess = (user: User) => {
    setAuthSession(user);
    setCurrentUser(user);
  };

  const handleLogout = () => {
    ApiService.logout();
    setAuthSession(null);
    setCurrentUser(null);
  };

  const handleSwitchUser = (user: User) => {
    ApiService.setCurrentUser(user);
    setCurrentUser(user);
    setAuthSession(user);
  };

  if (!authSession || !currentUser) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <DataProvider enabled={true}>
      <AppInner
        authSession={authSession}
        currentUser={currentUser}
        onLogout={handleLogout}
        onSwitchUser={handleSwitchUser}
      />
    </DataProvider>
  );
}
