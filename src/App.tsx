import React, { useState, useEffect } from 'react';
import { StorageService } from './services/storage';
import { User } from './types';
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

export default function App() {
  // Auth Session State - Strict Gating
  const [authSession, setAuthSession] = useState<User | null>(() => StorageService.getAuthSession());
  const [currentUser, setCurrentUser] = useState<User>(() => authSession || StorageService.getCurrentUser());

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(null);
  const [viewingBreakdownId, setViewingBreakdownId] = useState<string | null>(null);
  const [viewingPmId, setViewingPmId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Mobile Navigation Drawer State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Modals & Drawers
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isAuditLogsOpen, setIsAuditLogsOpen] = useState(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [isSwitchUserOpen, setIsSwitchUserOpen] = useState(false);

  // Trigger state refresh
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    StorageService.init();
  }, []);

  const handleDataChanged = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleLoginSuccess = (user: User) => {
    setAuthSession(user);
    setCurrentUser(user);
    StorageService.setCurrentUser(user);
    handleDataChanged();
  };

  const handleLogout = () => {
    StorageService.logout();
    setAuthSession(null);
  };

  const handleSwitchUser = (user: User) => {
    setCurrentUser(user);
    StorageService.setCurrentUser(user);
    setAuthSession(user);
    handleDataChanged();
  };

  const handleSelectMachine360 = (machineId: string | null) => {
    setSelectedMachineId(machineId);
    setActiveTab('machines');
  };

  // IF NOT AUTHENTICATED -> RENDER LOGIN PAGE ONLY (Strict Security Gate)
  if (!authSession) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const kpis = StorageService.getKPIs();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500 selection:text-white">
      
      {/* Top Header */}
      <Header
        currentUser={currentUser}
        onOpenSwitchUser={() => setIsSwitchUserOpen(true)}
        onLogout={handleLogout}
        onOpenAuditLogs={() => setIsAuditLogsOpen(true)}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        isMobileMenuOpen={isMobileMenuOpen}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Navigation Sidebar & Mobile Drawer */}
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

        {/* Content View Container - Responsive Spacing & Bottom Padding for Mobile Nav */}
        <main className="flex-1 p-3 sm:p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6 pb-24 lg:pb-6">
          
          {viewingBreakdownId ? (
            <BreakdownDetailPage
              breakdownId={viewingBreakdownId}
              onBack={() => setViewingBreakdownId(null)}
              currentUser={currentUser}
              onDataChanged={handleDataChanged}
              onViewPmDetail={(pmId) => {
                setViewingBreakdownId(null);
                setViewingPmId(pmId);
              }}
            />
          ) : viewingPmId ? (
            <PmDetailPage
              pmId={viewingPmId}
              onBack={() => setViewingPmId(null)}
              currentUser={currentUser}
              onDataChanged={handleDataChanged}
              onViewBreakdownDetail={(bdId) => {
                setViewingPmId(null);
                setViewingBreakdownId(bdId);
              }}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  onNavigateTo={(tab) => {
                    setViewingBreakdownId(null);
                    setViewingPmId(null);
                    setActiveTab(tab);
                  }}
                  onSelectMachine={handleSelectMachine360}
                />
              )}

              {activeTab === 'machines' && (
                <MachinesView
                  currentUser={currentUser}
                  selectedMachineId={selectedMachineId}
                  onSelectMachine={setSelectedMachineId}
                  onDataChanged={handleDataChanged}
                />
              )}

              {activeTab === 'hmr' && (
                <DailyHmrView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                />
              )}

              {activeTab === 'daily-logs' && (
                <DailyLogsView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                />
              )}

              {activeTab === 'breakdowns' && (
                <BreakdownsView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                  onViewBreakdownDetail={(id) => setViewingBreakdownId(id)}
                />
              )}

              {activeTab === 'pm' && (
                <PmView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                  onViewPmDetail={(id) => setViewingPmId(id)}
                />
              )}

              {activeTab === 'pm-settings' && (
                <PmSettingsView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                />
              )}

              {activeTab === 'spare-parts' && (
                <SparePartsView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                  onNavigateTab={(tab) => {
                    setViewingBreakdownId(null);
                    setViewingPmId(null);
                    setActiveTab(tab as ActiveTab);
                  }}
                  onViewBreakdownDetail={(id) => setViewingBreakdownId(id)}
                  onViewPmDetail={(id) => setViewingPmId(id)}
                />
              )}

              {activeTab === 'training' && (
                <TrainingView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                />
              )}

              {activeTab === 'machine-issues' && (
                <MachineIssuesView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                />
              )}

              {activeTab === 'safety' && (
                <SafetyView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsView
                  currentUser={currentUser}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsView />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  currentUser={currentUser}
                  onDataChanged={handleDataChanged}
                />
              )}
            </>
          )}

        </main>

      </div>

      {/* Global Modals & Drawers */}
      <QuickActionModal
        isOpen={isQuickActionOpen}
        onClose={() => setIsQuickActionOpen(false)}
        currentUser={currentUser}
        onDataChanged={handleDataChanged}
      />

      <AuditLogModal
        isOpen={isAuditLogsOpen}
        onClose={() => setIsAuditLogsOpen(false)}
      />

      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onSelectMachine={handleSelectMachine360}
      />

      <AiAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
      />

      <UserSwitchModal
        isOpen={isSwitchUserOpen}
        onClose={() => setIsSwitchUserOpen(false)}
        currentUser={currentUser}
        onSelectUser={handleSwitchUser}
      />

    </div>
  );
}
