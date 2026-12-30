import { useEffect, useRef, useState } from 'react';
import { ConfirmProvider } from './components/ConfirmProvider';
import { InstallTip } from './components/InstallTip';
import { ChecklistIcon, CheckIcon, TemplateIcon } from './components/Icons';
import { HomePage } from './pages/HomePage';
import { TemplatesPage } from './pages/TemplatesPage';
import { formatToday } from './utils/format';

type TabKey = 'home' | 'templates';

const TABS: { key: TabKey; label: string; icon: typeof ChecklistIcon }[] = [
  { key: 'home', label: '清单', icon: ChecklistIcon },
  { key: 'templates', label: '模板', icon: TemplateIcon },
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
          subtitle: '管理每日 / 每周 / 每月 / 多月清单模板',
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
