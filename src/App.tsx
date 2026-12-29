import { useEffect, useRef, useState } from 'react';
import { ConfirmProvider } from './components/ConfirmProvider';
import { InstallTip } from './components/InstallTip';
import { ChecklistIcon, CheckIcon, SupplyIcon, TemplateIcon } from './components/Icons';
import { HomePage } from './pages/HomePage';
import { TemplatesPage } from './pages/TemplatesPage';
import { SuppliesPage } from './pages/SuppliesPage';
import { formatToday } from './utils/format';

type TabKey = 'home' | 'templates' | 'supplies';

const TABS: { key: TabKey; label: string; icon: typeof ChecklistIcon }[] = [
  { key: 'home', label: '清单', icon: ChecklistIcon },
  { key: 'templates', label: '模板', icon: TemplateIcon },
  { key: 'supplies', label: '物资', icon: SupplyIcon },
];

function AppShell() {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const mainRef = useRef<HTMLElement>(null);
  const today = formatToday();

  const header = (() => {
    switch (activeTab) {
      case 'home':
        return {
          title: '必做清单',
          subtitle: today,
        };
      case 'templates':
        return {
          title: '模板管理',
          subtitle: '按周期整理你的必做事项',
        };
      case 'supplies':
        return {
          title: '物资更换',
          subtitle: '记录更换周期，到期自动提醒',
        };
    }
  })();

  useEffect(() => {
    document.title = activeTab === 'home' ? '必做清单' : `${header.title} · 必做清单`;
    mainRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab, header.title]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-topline">
          <p className="header-kicker">MUSTDO</p>
          <span className="header-mark" aria-hidden="true">
            <CheckIcon size={18} strokeWidth={2.2} />
          </span>
        </div>
        <h1>{header.title}</h1>
        <p className="header-subtitle">{header.subtitle}</p>
      </header>

      <main className="app-main" ref={mainRef}>
        <InstallTip />
        {activeTab === 'home' ? <HomePage onOpenTemplates={() => setActiveTab('templates')} /> : null}
        {activeTab === 'templates' ? <TemplatesPage /> : null}
        {activeTab === 'supplies' ? <SuppliesPage /> : null}
      </main>

      <nav className="tab-bar" aria-label="主导航">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              className={`tab-item ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="tab-icon">
                <Icon size={22} />
              </span>
              <span className="tab-label">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ConfirmProvider>
      <AppShell />
    </ConfirmProvider>
  );
}
