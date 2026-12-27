import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  Bot,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  Database,
  ExternalLink,
  FileBarChart,
  FileSearch,
  Globe2,
  GraduationCap,
  Headphones,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Link2,
  LockKeyhole,
  LogIn,
  LogOut,
  Map,
  Menu,
  MessageSquareWarning,
  Moon,
  Network,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Radio,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  UserRound,
  UsersRound,
  X,
  Zap,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Language = 'ru' | 'uz' | 'en';
type Theme = 'dark' | 'light';
type Screen =
  | 'command'
  | 'check'
  | 'report'
  | 'alert'
  | 'analysis'
  | 'geomap'
  | 'news'
  | 'regional'
  | 'academy'
  | 'registry'
  | 'admin'
  | 'settings'
  | 'profile';
type RiskLevel = 'critical' | 'high' | 'medium' | 'low';

type Country = {
  id: string;
  name: string;
  short: string;
  cases: number;
  risk: RiskLevel;
  position: { left: string; top: string };
  color: string;
};

type AlertItem = {
  id: string;
  level: RiskLevel;
  country: string;
  title: string;
  description: string;
  action: string;
  time: string;
};

type ReportDraft = {
  country: string;
  region: string;
  category: string;
  channel: string;
  indicator: string;
  description: string;
  lossReported: boolean;
  contact: string;
};

type AuthUser = {
  email?: string;
  app_metadata?: Record<string, unknown>;
};

const countries: Country[] = [
  { id: 'uzbekistan', name: 'Uzbekistan', short: 'UZ', cases: 1248, risk: 'high', position: { left: '51%', top: '43%' }, color: '#55d6ff' },
  { id: 'kazakhstan', name: 'Kazakhstan', short: 'KZ', cases: 936, risk: 'medium', position: { left: '48%', top: '30%' }, color: '#5eead4' },
  { id: 'kyrgyzstan', name: 'Kyrgyzstan', short: 'KG', cases: 412, risk: 'medium', position: { left: '57%', top: '45%' }, color: '#ffbd69' },
  { id: 'tajikistan', name: 'Tajikistan', short: 'TJ', cases: 286, risk: 'high', position: { left: '58%', top: '54%' }, color: '#ff7d9c' },
  { id: 'turkmenistan', name: 'Turkmenistan', short: 'TM', cases: 198, risk: 'low', position: { left: '43%', top: '51%' }, color: '#a9a7ff' },
];

const alerts: AlertItem[] = [
  { id: 'a1', level: 'critical', country: 'UZ / KZ', title: 'APK under the cover of a delivery notice', description: 'A campaign uses fake courier pages to make users install a package and grant access to SMS.', action: 'Do not install files from messages. Verify the order in the official app.', time: '12 min ago' },
  { id: 'a2', level: 'high', country: 'KG / TJ', title: 'Voice clone calls from relatives', description: 'Operators use a short voice sample to imitate a family member and request an urgent transfer.', action: 'Call back through a known number and use a family code word.', time: '34 min ago' },
  { id: 'a3', level: 'high', country: 'CA / region', title: 'Investment funnels in social networks', description: 'Landing pages promise guaranteed profit and redirect victims to private messengers.', action: 'Treat guaranteed profit as a red flag. Never pay a withdrawal commission.', time: '1 h ago' },
  { id: 'a4', level: 'medium', country: 'KZ', title: 'Fake mobile operator renewal', description: 'Callers request passport details for a fictional contract renewal.', action: 'End the call and contact the operator using an official channel.', time: '2 h ago' },
];

const categories = [
  'Phishing link or site',
  'Malicious APK',
  'Fake bank or authority call',
  'Investment scam',
  'Deepfake or voice clone',
  'Dropper recruitment',
  'Account takeover',
  'Other',
];
const channels = ['Telegram', 'WhatsApp', 'SMS', 'Phone call', 'Website', 'Social network', 'Other'];
const regions: Record<string, string[]> = {
  Uzbekistan: ['Tashkent city', 'Tashkent region', 'Samarkand region', 'Fergana region', 'Bukhara region'],
  Kazakhstan: ['Astana', 'Almaty', 'Shymkent', 'Turkistan region', 'Karaganda region'],
  Kyrgyzstan: ['Bishkek', 'Osh', 'Chuy region', 'Issyk-Kul region'],
  Tajikistan: ['Dushanbe', 'Sughd region', 'Khatlon region', 'Gorno-Badakhshan'],
  Turkmenistan: ['Ashgabat', 'Ahal region', 'Balkan region', 'Mary region'],
};

const quizQuestions = [
  { question: 'A caller says they are from a bank and asks for the code from your SMS.', answers: ['Give the code to stop the transfer', 'End the call and contact the bank through an official number', 'Ask the caller to repeat the request'], correct: 1, explanation: 'A bank employee will never ask for a one-time code. Urgency is a classic pressure tactic.' },
  { question: 'A known contact sends an APK file named “delivery-confirmation”.', answers: ['Install it to see the delivery details', 'Do not install it; verify the message through another channel', 'Forward it to a group for advice'], correct: 1, explanation: 'An APK can request access to SMS and banking apps. A compromised account may be sending the file.' },
  { question: 'A “job” asks you to receive money on your card and forward it for a percentage.', answers: ['Accept if the amount is small', 'Refuse; this may be a money-laundering chain', 'Accept after sending a photo of the card'], correct: 1, explanation: 'Dropper schemes make a person part of the movement of stolen funds.' },
];

const translations: Record<Language, Record<string, string>> = {
  ru: {
    command: 'Командный центр', check: 'Cyber Check', report: 'Cyber Report', alert: 'Cyber Alert', analysis: 'Cyber Analysis', geomap: 'Cyber Geomap', news: 'Cyber News', regional: 'Regional Intelligence', academy: 'Cyber Academy', registry: 'Cyber Registry', admin: 'Администрирование', settings: 'Настройки системы', profile: 'Профиль пользователя',
    overview: 'Оперативная картина региона', live: 'Система в сети', demo: 'Демонстрационный слой', search: 'Поиск по системе', notifications: 'Уведомления', language: 'Язык', theme: 'Тема', dark: 'Тёмная', light: 'Светлая', back: 'Назад', open: 'Открыть модуль', viewAll: 'Смотреть все', alerts: 'Актуальные предупреждения', quick: 'Быстрый доступ', countries: 'Страны региона', status: 'Статус системы', reports: 'Обращения', threats: 'Угрозы', verified: 'Проверено', safe: 'Стабильно', loading: 'Инициализация системы', skip: 'Пропустить', version: 'Версия 0.9.4 · CA INTELLIGENCE',
  },
  uz: {
    command: 'Boshqaruv markazi', check: 'Cyber Check', report: 'Cyber Report', alert: 'Cyber Alert', analysis: 'Cyber Analysis', geomap: 'Cyber Geomap', news: 'Cyber News', regional: 'Regional Intelligence', academy: 'Cyber Academy', registry: 'Cyber Registry', admin: 'Boshqaruv', settings: 'Tizim sozlamalari', profile: 'Foydalanuvchi profili',
    overview: 'Mintaqaning tezkor ko‘rinishi', live: 'Tizim onlayn', demo: 'Namoyish qatlami', search: 'Tizimdan izlash', notifications: 'Bildirishnomalar', language: 'Til', theme: 'Mavzu', dark: 'To‘q', light: 'Yorug‘', back: 'Orqaga', open: 'Modulni ochish', viewAll: 'Barchasini ko‘rish', alerts: 'Dolzarb ogohlantirishlar', quick: 'Tezkor kirish', countries: 'Mintaqa davlatlari', status: 'Tizim holati', reports: 'Murojaatlar', threats: 'Tahdidlar', verified: 'Tasdiqlangan', safe: 'Barqaror', loading: 'Tizim ishga tushmoqda', skip: 'O‘tkazib yuborish', version: 'Versiya 0.9.4 · CA INTELLIGENCE',
  },
  en: {
    command: 'Command center', check: 'Cyber Check', report: 'Cyber Report', alert: 'Cyber Alert', analysis: 'Cyber Analysis', geomap: 'Cyber Geomap', news: 'Cyber News', regional: 'Regional Intelligence', academy: 'Cyber Academy', registry: 'Cyber Registry', admin: 'Administration', settings: 'System settings', profile: 'User profile',
    overview: 'Regional threat picture', live: 'System online', demo: 'Demonstration layer', search: 'Search the system', notifications: 'Notifications', language: 'Language', theme: 'Theme', dark: 'Dark', light: 'Light', back: 'Back', open: 'Open module', viewAll: 'View all', alerts: 'Current alerts', quick: 'Quick access', countries: 'Regional countries', status: 'System status', reports: 'Reports', threats: 'Threats', verified: 'Verified', safe: 'Stable', loading: 'Initializing system', skip: 'Skip', version: 'Version 0.9.4 · CA INTELLIGENCE',
  },
};

const screenMeta: Record<Screen, { icon: typeof LayoutDashboard; group: 'primary' | 'intelligence' | 'system' }> = {
  command: { icon: LayoutDashboard, group: 'primary' }, check: { icon: ShieldCheck, group: 'primary' }, report: { icon: MessageSquareWarning, group: 'primary' }, alert: { icon: Bell, group: 'primary' }, analysis: { icon: TrendingUp, group: 'intelligence' }, geomap: { icon: Map, group: 'intelligence' }, news: { icon: Newspaper, group: 'intelligence' }, regional: { icon: Network, group: 'intelligence' }, academy: { icon: GraduationCap, group: 'intelligence' }, registry: { icon: Database, group: 'intelligence' }, admin: { icon: UsersRound, group: 'system' }, settings: { icon: Settings, group: 'system' }, profile: { icon: UserRound, group: 'system' },
};

const navigationGroups: Array<{ key: 'primary' | 'intelligence' | 'system'; label: string; items: Screen[] }> = [
  { key: 'primary', label: 'Operations', items: ['command', 'check', 'report', 'alert'] },
  { key: 'intelligence', label: 'Intelligence', items: ['analysis', 'geomap', 'news', 'regional', 'academy', 'registry'] },
  { key: 'system', label: 'System', items: ['admin', 'settings', 'profile'] },
];

const levelLabels: Record<Language, Record<RiskLevel, string>> = {
  ru: { critical: 'Критично', high: 'Высокий', medium: 'Средний', low: 'Низкий' },
  uz: { critical: 'Kritik', high: 'Yuqori', medium: 'O‘rta', low: 'Past' },
  en: { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' },
};

function getCopy(language: Language, key: string): string {
  return translations[language][key] ?? translations.en[key] ?? key;
}

function RiskBadge({ level, language }: { level: RiskLevel; language: Language }) {
  return <span className={`risk-badge risk-${level}`}><span className="risk-dot" />{levelLabels[language][level]}</span>;
}

function SectionHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function MetricCard({ label, value, change, icon: Icon, tone = 'cyan', onClick }: { label: string; value: string; change?: string; icon: typeof Activity; tone?: string; onClick?: () => void }) {
  return (
    <button className={`metric-card tone-${tone}`} onClick={onClick} type="button">
      <div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={16} /></span></div>
      <div className="metric-value">{value}</div>
      {change && <div className="metric-change"><ArrowUpRight size={13} />{change}</div>}
      <div className="metric-scan" />
    </button>
  );
}

function CyberMap({ selectedCountry, onSelect, large = false }: { selectedCountry: string | null; onSelect: (country: Country) => void; large?: boolean }) {
  return (
    <div className={`cyber-map ${large ? 'map-large' : ''}`}>
      <div className="map-grid" />
      <div className="map-radar radar-one" />
      <div className="map-radar radar-two" />
      <svg className="map-world" viewBox="0 0 900 420" role="img" aria-label="Central Asia threat map">
        <path d="M66 135l38-26 52 9 31-25 55 16 21 37 51 8 23 35 45-4 27 23-11 32-47 10-32 25-36-7-31 22-40-14-32 19-46-19-25-34-31-21 6-31z" />
        <path d="M512 117l42-18 43 17 27-19 55 22 25 39 42 10 34 30-10 31-42 6-25 31-40-2-27 31-34-17-47 14-23-26-32-6-14-39 25-30z" />
        <path d="M240 267l43-8 31 21 5 43-28 31-37-12-28-35z" />
        <path d="M669 283l41 4 29 27-18 38-45 5-22-31z" />
        <path d="M428 322l36-9 34 24-10 39-38 3-27-27z" />
      </svg>
      <div className="map-scanline" />
      <div className="map-label label-region">CENTRAL ASIA / LIVE THREAT LAYER</div>
      <div className="map-label label-coordinates">41.3775° N · 64.5853° E</div>
      <div className="map-core"><Shield size={26} /><span>CA</span></div>
      {countries.map((country) => (
        <button key={country.id} type="button" className={`country-node ${selectedCountry === country.id ? 'selected' : ''}`} style={{ left: country.position.left, top: country.position.top }} onClick={() => onSelect(country)} aria-label={`Open ${country.name}`}>
          <span className="node-pulse" style={{ backgroundColor: country.color }} />
          <span className="node-ring" />
          <span className="node-label">{country.short}</span>
        </button>
      ))}
      <div className="map-legend"><span><i className="legend-cyan" /> monitored</span><span><i className="legend-red" /> elevated</span><span><i className="legend-amber" /> signal</span></div>
    </div>
  );
}

function Shell({ children, screen, onNavigate, language, setLanguage, theme, setTheme, reducedMotion, setReducedMotion, onOpenMobileMenu, sidebarCollapsed, setSidebarCollapsed, session, onSignOut }: { children: ReactNode; screen: Screen; onNavigate: (next: Screen) => void; language: Language; setLanguage: (language: Language) => void; theme: Theme; setTheme: (theme: Theme) => void; reducedMotion: boolean; setReducedMotion: (value: boolean) => void; onOpenMobileMenu: () => void; sidebarCollapsed: boolean; setSidebarCollapsed: (value: boolean) => void; session: AuthUser | null; onSignOut: () => void }) {
  const t = (key: string) => getCopy(language, key);
  const [commandOpen, setCommandOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const current = screenMeta[screen];
  const currentLabel = t(screen);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full';
    localStorage.setItem('csca-theme', theme);
    localStorage.setItem('csca-motion', reducedMotion ? 'reduced' : 'full');
  }, [theme, reducedMotion]);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="brand-lockup" onClick={() => onNavigate('command')} role="button" tabIndex={0}>
          <div className="brand-mark"><Shield size={22} /></div>
          {!sidebarCollapsed && <div><strong>CYBER SHIELD <em>CA</em></strong><span>Central Asia Cyber Intelligence</span></div>}
        </div>
        <div className="sidebar-status"><span className="online-dot" />{!sidebarCollapsed && <span>{t('live')} <b>·</b> 99.98%</span>}</div>
        <nav className="sidebar-nav">
          {navigationGroups.map((group) => (
            <div className="nav-group" key={group.key}>
              {!sidebarCollapsed && <div className="nav-group-label">{group.label}</div>}
              {group.items.map((item) => {
                const Icon = screenMeta[item].icon;
                return <button key={item} type="button" className={`nav-item ${screen === item ? 'active' : ''}`} onClick={() => onNavigate(item)} title={sidebarCollapsed ? t(item) : undefined}><Icon size={17} /><span>{!sidebarCollapsed && t(item)}</span>{item === 'alert' && !sidebarCollapsed && <b className="nav-count">4</b>}</button>;
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {!sidebarCollapsed && <div className="system-card"><div className="system-card-top"><span>THREAT ENGINE</span><span className="status-live">LIVE</span></div><div className="system-progress"><i /></div><small>Signal processing nominal</small></div>}
          <button type="button" className="nav-item" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>{sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}<span>{!sidebarCollapsed && 'Collapse rail'}</span></button>
        </div>
      </aside>
      <div className="shell-main">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu-button" type="button" onClick={onOpenMobileMenu}><Menu size={19} /></button><div className="breadcrumb"><span>CA / {current.group.toUpperCase()}</span><ChevronRight size={14} /><strong>{currentLabel}</strong></div></div>
          <div className="topbar-actions">
            <button type="button" className="search-trigger" onClick={() => setCommandOpen(true)}><Search size={15} /><span>{t('search')}</span><kbd>⌘ K</kbd></button>
            <div className="topbar-divider" />
            <button type="button" className="icon-button" onClick={() => setNotificationsOpen(!notificationsOpen)} aria-label={t('notifications')}><Bell size={17} /><span className="notification-pip" /></button>
            <button type="button" className="avatar-button" onClick={() => onNavigate('profile')}><span>AS</span><ChevronDown size={13} /></button>
          </div>
          {notificationsOpen && <div className="notification-popover"><div className="popover-heading"><strong>{t('notifications')}</strong><span>4 new</span></div>{alerts.slice(0, 3).map((alert) => <button type="button" className="notification-row" key={alert.id} onClick={() => { onNavigate('alert'); setNotificationsOpen(false); }}><span className={`notification-icon ${alert.level}`}><AlertTriangle size={14} /></span><span><b>{alert.title}</b><small>{alert.time}</small></span></button>)}</div>}
        </header>
        <main className="workspace"><div key={screen} className="screen-transition">{children}</div></main>
        <footer className="shell-footer"><span><span className="online-dot" /> Secure workspace</span><span>Sources are marked by confidence · Demo layer enabled</span><span>© 2026 CYBER SHIELD CA</span></footer>
      </div>
      {commandOpen && <div className="command-overlay" role="dialog" aria-modal="true" onClick={() => setCommandOpen(false)}><div className="command-panel" onClick={(event) => event.stopPropagation()}><div className="command-input"><Search size={18} /><input autoFocus placeholder="Search modules, countries, indicators..." /><kbd>ESC</kbd></div><div className="command-results"><span>Quick navigation</span>{['command', 'check', 'report', 'analysis', 'geomap', 'academy'].map((item) => <button type="button" key={item} onClick={() => { onNavigate(item as Screen); setCommandOpen(false); }}><span className="result-icon">{(() => { const Icon = screenMeta[item as Screen].icon; return <Icon size={15} />; })()}</span>{t(item)}<ChevronRight size={14} /></button>)}</div></div></div>}
    </div>
  );
}

function SplashScreen({ language, onComplete }: { language: Language; onComplete: () => void }) {
  const t = (key: string) => getCopy(language, key);
  const [progress, setProgress] = useState(12);
  useEffect(() => {
    const timer = window.setInterval(() => setProgress((value) => Math.min(value + 7, 100)), 110);
    const complete = window.setTimeout(onComplete, 1700);
    return () => { window.clearInterval(timer); window.clearTimeout(complete); };
  }, [onComplete]);
  return <div className="splash-screen"><div className="splash-stars" /><div className="splash-lines" /><div className="splash-center"><div className="splash-orbit orbit-a" /><div className="splash-orbit orbit-b" /><div className="splash-shield"><Shield size={68} strokeWidth={1.2} /><div className="splash-core">CA</div></div><div className="splash-brand">CYBER SHIELD <em>CA</em></div><div className="splash-subtitle">CENTRAL ASIA CYBER THREAT INTELLIGENCE</div><div className="splash-progress"><span style={{ width: `${progress}%` }} /></div><div className="splash-meta"><span>{t('loading')} · {progress}%</span><span>{t('version')}</span></div><button className="splash-skip" type="button" onClick={onComplete}>{t('skip')}</button></div><div className="splash-coordinates">SYSTEM NODE 41.3775°N / 64.5853°E</div></div>;
}

function CommandCenter({ language, onNavigate, onSelectCountry }: { language: Language; onNavigate: (screen: Screen) => void; onSelectCountry: (country: Country) => void }) {
  const t = (key: string) => getCopy(language, key);
  return <>
    <SectionHeading eyebrow="LIVE / REGIONAL FUSION" title={t('overview')} description="A focused view of the most important signals across five Central Asian states." action={<div className="heading-actions"><span className="live-pill"><span className="online-dot" /> LIVE FEED</span><span className="date-pill">21 DEC 2026 · 14:42 UTC+5</span></div>} />
    <div className="dashboard-grid">
      <div className="metrics-row"><MetricCard label="Active threat signals" value="24" change="8.4% vs last period" icon={Activity} tone="red" onClick={() => onNavigate('alert')} /><MetricCard label="Reports received" value="2,184" change="12.6% vs last period" icon={MessageSquareWarning} tone="cyan" onClick={() => onNavigate('report')} /><MetricCard label="Indicators verified" value="738" change="4.2% verified" icon={ShieldCheck} tone="green" onClick={() => onNavigate('registry')} /><MetricCard label="System confidence" value="96.8%" change="Stable signal quality" icon={Target} tone="amber" onClick={() => onNavigate('analysis')} /></div>
      <div className="map-panel panel"><div className="panel-heading"><div><span className="eyebrow">GEOSPATIAL INTELLIGENCE</span><h2>Central Asia threat map</h2></div><button className="text-button" type="button" onClick={() => onNavigate('geomap')}>Open full map <ExternalLink size={13} /></button></div><CyberMap selectedCountry={null} onSelect={onSelectCountry} /></div>
      <div className="signal-panel panel"><div className="panel-heading"><div><span className="eyebrow">SIGNAL QUEUE</span><h2>{t('alerts')}</h2></div><button className="icon-button" type="button" onClick={() => onNavigate('alert')}><ChevronRight size={17} /></button></div><div className="alert-list">{alerts.slice(0, 4).map((alert) => <button className="alert-row" type="button" key={alert.id} onClick={() => onNavigate('alert')}><span className={`alert-severity severity-${alert.level}`} /><span className="alert-row-content"><span className="alert-row-top"><span>{alert.country}</span><small>{alert.time}</small></span><strong>{alert.title}</strong><small>{alert.description}</small></span><ChevronRight size={15} /></button>)}</div><button className="panel-link" type="button" onClick={() => onNavigate('alert')}>Open signal queue <ArrowUpRight size={14} /></button></div>
      <div className="country-panel panel"><div className="panel-heading"><div><span className="eyebrow">REGIONAL COVERAGE</span><h2>{t('countries')}</h2></div><button className="text-button" type="button" onClick={() => onNavigate('regional')}>{t('viewAll')}</button></div><div className="country-list">{countries.map((country) => <button className="country-row" type="button" key={country.id} onClick={() => onSelectCountry(country)}><span className="country-code" style={{ color: country.color, borderColor: `${country.color}55` }}>{country.short}</span><span className="country-name"><strong>{country.name}</strong><small>{country.cases.toLocaleString()} reported signals</small></span><RiskBadge level={country.risk} language={language} /></button>)}</div></div>
      <div className="activity-panel panel"><div className="panel-heading"><div><span className="eyebrow">SIGNAL VELOCITY</span><h2>Incident activity</h2></div><span className="chart-period">LAST 7 DAYS <ChevronDown size={13} /></span></div><div className="sparkline"><svg viewBox="0 0 520 150" preserveAspectRatio="none"><defs><linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#55d6ff" stopOpacity=".3" /><stop offset="1" stopColor="#55d6ff" stopOpacity="0" /></linearGradient></defs><path className="spark-area" d="M0 127 C35 120 52 123 76 107 S112 115 142 94 S184 105 210 76 S250 85 277 62 S315 87 341 67 S375 52 401 72 S439 40 470 51 S500 28 520 18 L520 150 L0 150Z" /><path className="spark-line" d="M0 127 C35 120 52 123 76 107 S112 115 142 94 S184 105 210 76 S250 85 277 62 S315 87 341 67 S375 52 401 72 S439 40 470 51 S500 28 520 18" /></svg><div className="chart-labels"><span>15 DEC</span><span>18 DEC</span><span>21 DEC</span></div></div></div>
    </div>
    <div className="quick-access"><div className="quick-label"><span className="eyebrow">{t('quick')}</span><strong>Jump into a workspace</strong></div>{[{ icon: ShieldCheck, label: 'Scan a signal', screen: 'check' as Screen, color: 'cyan' }, { icon: Send, label: 'File a report', screen: 'report' as Screen, color: 'amber' }, { icon: FileBarChart, label: 'View analysis', screen: 'analysis' as Screen, color: 'green' }, { icon: GraduationCap, label: 'Train with Academy', screen: 'academy' as Screen, color: 'pink' }].map((item) => <button className={`quick-card quick-${item.color}`} key={item.label} type="button" onClick={() => onNavigate(item.screen)}><item.icon size={19} /><span>{item.label}</span><ArrowUpRight size={14} /></button>)}</div>
  </>;
}

function CheckWorkspace({ language, onNavigate }: { language: Language; onNavigate: (screen: Screen) => void }) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<{ score: number; level: RiskLevel; findings: string[] } | null>(null);
  const samples = ['Your card is blocked. Verify immediately and send the SMS code.', 'Congratulations, you won a guaranteed investment bonus. Transfer a small fee to unlock it.', 'Meeting confirmed for tomorrow at 10:00.'];
  const runCheck = (value = input) => {
    const normalized = value.toLowerCase();
    const findings: string[] = [];
    let score = 0;
    if (/code|sms|otp|cvv|парол|код|kodi|karta/.test(normalized)) { findings.push('Request for a one-time code or banking credential'); score += 32; }
    if (/urgent|immediately|blocked|срочно|заблок|tezda|shoshilinch/.test(normalized)) { findings.push('Pressure through urgency or fear'); score += 22; }
    if (/transfer|pay|fee|investment|bonus|перев|комис|инвест|влож|to‘lov|daromad/.test(normalized)) { findings.push('Request for money or guaranteed profit'); score += 28; }
    if (/apk|install|anydesk|download|установ|скач/.test(normalized)) { findings.push('Suspicious file or remote-access request'); score += 35; }
    if (/https?:\/\/|www\.|\.xyz|\.top|bit\.ly/.test(normalized)) { findings.push('Link requiring independent verification'); score += 18; }
    const finalScore = Math.min(score, 100);
    setResult({ score: finalScore, level: finalScore >= 60 ? 'critical' : finalScore >= 30 ? 'high' : finalScore > 0 ? 'medium' : 'low', findings });
  };
  return <><SectionHeading eyebrow="THREAT TRIAGE / INPUT ANALYSIS" title="Cyber Check" description="Inspect text, links, phone messages and suspicious offers with transparent explainable signals." action={<button className="secondary-button" type="button" onClick={() => setInput('')}>Clear <X size={14} /></button>} /><div className="check-layout"><div className="panel input-panel"><div className="module-tabs"><button className="active" type="button"><MessageSquareWarning size={15} />Message</button><button type="button"><Link2 size={15} />Link</button><button type="button"><Headphones size={15} />Phone</button><button type="button"><Bot size={15} />Deepfake cues</button></div><label htmlFor="signal-input">Paste a suspicious message or link</label><textarea id="signal-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Paste the content here. Do not enter passwords, card numbers or SMS codes." /><div className="privacy-note"><LockKeyhole size={14} /><span>Analysis runs in the workspace. Never share secrets or full payment details.</span></div><div className="sample-row"><span>Try a sample</span>{samples.map((sample, index) => <button type="button" key={sample} onClick={() => { setInput(sample); runCheck(sample); }}>0{index + 1}</button>)}</div><button className="primary-button full" type="button" onClick={() => runCheck()}><ShieldCheck size={16} />Run explainable analysis <ArrowUpRight size={15} /></button></div><div className="panel check-result-panel">{result ? <div className="result-content"><div className="result-head"><div><span className="eyebrow">ANALYSIS COMPLETE</span><h2>{result.level === 'low' ? 'No obvious red flags' : 'Signals require attention'}</h2></div><div className={`score-ring score-${result.level}`}><strong>{result.score}</strong><span>/100</span></div></div><div className="risk-meter"><span style={{ width: `${Math.max(result.score, 4)}%` }} /></div><p className="result-summary">{result.level === 'low' ? 'The rules did not detect common fraud patterns. This is not proof that the message is safe.' : 'Several patterns match known social-engineering techniques. Pause and verify through an independent channel.'}</p><div className="finding-list">{result.findings.length ? result.findings.map((finding) => <div className="finding" key={finding}><AlertTriangle size={15} /><span>{finding}</span></div>) : <div className="empty-state small"><Check size={18} /><span>No rule matched this content.</span></div>}</div><div className="result-actions"><button className="primary-button" type="button" onClick={() => onNavigate('report')}>Create a report <Send size={14} /></button><button className="secondary-button" type="button" onClick={() => setResult(null)}>New analysis</button></div></div> : <div className="empty-state"><div className="empty-icon"><FileSearch size={26} /></div><h3>Awaiting a signal</h3><p>Paste content on the left to receive a transparent risk score and suggested next steps.</p><div className="empty-grid"><span><Check size={14} />No automatic decisions</span><span><Check size={14} />Explainable findings</span><span><Check size={14} />Citizen-safe guidance</span></div></div>}</div></div></>;
}

function ReportWorkspace({ language }: { language: Language }) {
  const [draft, setDraft] = useState<ReportDraft>({ country: 'Uzbekistan', region: regions.Uzbekistan[0], category: categories[0], channel: channels[0], indicator: '', description: '', lossReported: false, contact: '' });
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [error, setError] = useState('');
  const updateDraft = (key: keyof ReportDraft, value: string | boolean) => setDraft((current) => ({ ...current, [key]: value }));
  const submitReport = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (draft.description.trim().length < 20) { setError('Please provide at least 20 characters describing what happened.'); return; }
    const caseNumber = `CA-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    if (supabase) {
      const { error: insertError } = await supabase.from('cyber_reports').insert({ case_number: caseNumber, country: draft.country, region: draft.region, category: draft.category, channel: draft.channel, indicator: draft.indicator || null, description: draft.description.trim(), loss_reported: draft.lossReported, contact: draft.contact || null });
      if (insertError) { setError('The secure intake service is unavailable. Your information was not sent. Please try again.'); return; }
    } else {
      localStorage.setItem(`csca-report-${caseNumber}`, JSON.stringify(draft));
    }
    setSubmitted(caseNumber);
  };
  if (submitted) return <><SectionHeading eyebrow="CASE INTAKE / CONFIRMED" title="Report received" description="Your report has been assigned a tracking number. Keep it for any follow-up." /><div className="success-panel panel"><div className="success-icon"><Check size={28} /></div><span className="eyebrow">TRACKING NUMBER</span><h2>{submitted}</h2><p>This public intake form stores your submission securely. It does not share it back with other visitors. If money or credentials were exposed, contact your bank and local authorities immediately.</p><div className="success-actions"><button className="primary-button" type="button" onClick={() => setSubmitted(null)}>Submit another report <Send size={14} /></button><button className="secondary-button" type="button" onClick={() => navigator.clipboard?.writeText(submitted)}>Copy number <ClipboardCheck size={14} /></button></div></div></>;
  return <><SectionHeading eyebrow="CASE INTAKE / PUBLIC CHANNEL" title="Cyber Report" description="Submit a suspected cybercrime for structured regional intelligence. Never include passwords, card numbers or SMS codes." action={<div className="secure-tag"><LockKeyhole size={14} /> Secure intake</div>} /><form className="report-layout" onSubmit={submitReport}><div className="panel form-panel"><div className="form-section-title"><span>01</span><div><h2>Event context</h2><p>Where did the incident happen?</p></div></div><div className="form-grid two"><label>Country<select value={draft.country} onChange={(event) => { const country = event.target.value; updateDraft('country', country); updateDraft('region', regions[country][0]); }}>{Object.keys(regions).map((country) => <option key={country}>{country}</option>)}</select></label><label>Region<select value={draft.region} onChange={(event) => updateDraft('region', event.target.value)}>{regions[draft.country].map((region) => <option key={region}>{region}</option>)}</select></label></div><div className="form-grid two"><label>Category<select value={draft.category} onChange={(event) => updateDraft('category', event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Channel<select value={draft.channel} onChange={(event) => updateDraft('channel', event.target.value)}>{channels.map((channel) => <option key={channel}>{channel}</option>)}</select></label></div><label>Suspicious number, link or account <input value={draft.indicator} maxLength={240} onChange={(event) => updateDraft('indicator', event.target.value)} placeholder="Optional — do not include passwords or access codes" /></label></div><div className="panel form-panel"><div className="form-section-title"><span>02</span><div><h2>What happened?</h2><p>Give enough detail for pattern matching.</p></div></div><label>Description <textarea required value={draft.description} maxLength={5000} onChange={(event) => updateDraft('description', event.target.value)} placeholder="Describe the message, call, website or transaction. Include the sequence of events and what was requested." /></label><label className="check-label"><input type="checkbox" checked={draft.lossReported} onChange={(event) => updateDraft('lossReported', event.target.checked)} /><span><strong>Money or personal data may have been exposed</strong><small>We will show immediate response steps after submission.</small></span></label><label>Optional follow-up contact <input value={draft.contact} maxLength={160} onChange={(event) => updateDraft('contact', event.target.value)} placeholder="Email or phone — optional" /></label>{error && <div className="form-error"><AlertCircle size={15} />{error}</div>}<div className="form-submit-row"><span><LockKeyhole size={13} />Do not submit secrets</span><button className="primary-button" type="submit"><Send size={15} />Submit report</button></div></div></form></>;
}

function AlertWorkspace({ language, onNavigate }: { language: Language; onNavigate: (screen: Screen) => void }) {
  const [filter, setFilter] = useState<'all' | RiskLevel>('all');
  const filteredAlerts = filter === 'all' ? alerts : alerts.filter((alert) => alert.level === filter);
  return <><SectionHeading eyebrow="REGIONAL WARNING CENTER" title="Cyber Alert" description="Operational warnings are grouped by severity, geography and citizen action." action={<button className="secondary-button" type="button" onClick={() => onNavigate('report')}>Report a related signal <Send size={14} /></button>} /><div className="alert-summary-row"><div className="panel alert-summary critical"><span className="summary-icon"><AlertTriangle size={17} /></span><span><b>01</b><small>Critical alerts</small></span></div><div className="panel alert-summary high"><span className="summary-icon"><Zap size={17} /></span><span><b>02</b><small>High severity</small></span></div><div className="panel alert-summary verified"><span className="summary-icon"><ShieldCheck size={17} /></span><span><b>12</b><small>Verified this week</small></span></div><div className="panel source-summary"><span className="eyebrow">SOURCE STATUS</span><strong>Public sources connected</strong><small>Each alert is marked by confidence before publication.</small></div></div><div className="filter-bar"><div className="filter-tabs">{(['all', 'critical', 'high', 'medium'] as const).map((item) => <button type="button" key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item === 'all' ? 'All signals' : item[0].toUpperCase() + item.slice(1)}</button>)}</div><span className="filter-count">{filteredAlerts.length} visible signals</span></div><div className="alert-feed">{filteredAlerts.map((alert) => <article className={`alert-card panel border-${alert.level}`} key={alert.id}><div className="alert-card-top"><RiskBadge level={alert.level} language={language} /><span>{alert.country}</span><time>{alert.time}</time></div><h2>{alert.title}</h2><p>{alert.description}</p><div className="alert-action"><span>Recommended action</span><strong>{alert.action}</strong></div><div className="alert-card-footer"><span><ShieldCheck size={14} /> Verification: public source synthesis</span><button type="button" className="text-button" onClick={() => onNavigate('report')}>Report related case <ArrowUpRight size={13} /></button></div></article>)}</div></>;
}

function AnalysisWorkspace() {
  const bars = [{ label: 'Phishing', value: 78, color: 'cyan' }, { label: 'Bank fraud', value: 66, color: 'red' }, { label: 'APK / remote access', value: 54, color: 'amber' }, { label: 'Investment scams', value: 42, color: 'green' }, { label: 'Deepfake', value: 28, color: 'pink' }];
  return <><SectionHeading eyebrow="PATTERN INTELLIGENCE / SYNTHESIS" title="Cyber Analysis" description="Explore normalized demonstration signals across categories, channels and time periods." action={<div className="period-selector"><button type="button" className="active">30 days</button><button type="button">90 days</button><button type="button">12 months</button></div>} /><div className="analysis-kpis"><div className="panel analysis-kpi"><span className="eyebrow">SIGNALS ANALYZED</span><strong>3,080</strong><span className="positive"><ArrowUpRight size={13} /> 14.8%</span></div><div className="panel analysis-kpi"><span className="eyebrow">REPEAT INDICATORS</span><strong>148</strong><span className="warning-text"><AlertTriangle size={13} /> 23 priority</span></div><div className="panel analysis-kpi"><span className="eyebrow">TOP CHANNEL</span><strong>Telegram</strong><span className="muted-text">42.1% of signals</span></div><div className="panel analysis-kpi"><span className="eyebrow">CROSS-BORDER LINKS</span><strong>37</strong><span className="positive"><Network size={13} /> 5 new clusters</span></div></div><div className="analysis-grid"><div className="panel chart-panel wide"><div className="panel-heading"><div><span className="eyebrow">THREAT MIX</span><h2>Recurring categories</h2></div><span className="chart-period">NORMALIZED SIGNALS</span></div><div className="horizontal-bars">{bars.map((bar) => <div className="horizontal-bar" key={bar.label}><div><span>{bar.label}</span><strong>{bar.value}%</strong></div><div className="bar-track"><i className={`bar-${bar.color}`} style={{ width: `${bar.value}%` }} /></div></div>)}</div></div><div className="panel chart-panel"><div className="panel-heading"><div><span className="eyebrow">ANOMALY PULSE</span><h2>Signal activity</h2></div><Activity size={17} className="cyan-icon" /></div><div className="pulse-chart"><div className="pulse-y"><span>100</span><span>50</span><span>0</span></div><div className="pulse-bars">{[48, 63, 52, 81, 58, 90, 67, 74, 55, 88, 76, 96].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div></div><div className="chart-labels"><span>01 DEC</span><span>15 DEC</span><span>21 DEC</span></div></div><div className="panel table-panel wide"><div className="panel-heading"><div><span className="eyebrow">REGIONAL DISTRIBUTION</span><h2>Reported signals by state</h2></div><button className="text-button" type="button">Export report <ExternalLink size={13} /></button></div><div className="data-table"><div className="table-row table-head"><span>Country</span><span>Signals</span><span>Change</span><span>Risk posture</span></div>{countries.map((country) => <div className="table-row" key={country.id}><span className="country-cell"><span className="mini-code" style={{ color: country.color }}>{country.short}</span>{country.name}</span><strong>{country.cases.toLocaleString()}</strong><span className="positive"><ArrowUpRight size={13} /> {country.id === 'uzbekistan' ? '18.4%' : '6.2%'}</span><RiskBadge level={country.risk} language="en" /></div>)}</div></div></div></>;
}

function GeomapWorkspace({ selectedCountry, setSelectedCountry }: { selectedCountry: Country | null; setSelectedCountry: (country: Country | null) => void }) {
  return <><SectionHeading eyebrow="GEOSPATIAL INTELLIGENCE / 05 STATES" title="Cyber Geomap" description="Select a country node to inspect regional concentration and cross-border signals." action={<div className="map-controls"><button type="button"><PlusIcon /></button><button type="button"><MinusIcon /></button><button type="button"><Target size={15} /></button></div>} /><div className="geomap-layout"><div className="panel full-map-panel"><CyberMap large selectedCountry={selectedCountry?.id ?? null} onSelect={setSelectedCountry} /><div className="map-toolbar"><span><span className="online-dot" /> 5 country nodes active</span><span>Updated 2 minutes ago</span><button type="button"><LayersIcon /> Layers <ChevronDown size={13} /></button></div></div><aside className="map-detail panel">{selectedCountry ? <><div className="detail-top"><div className="country-code large" style={{ color: selectedCountry.color, borderColor: `${selectedCountry.color}55` }}>{selectedCountry.short}</div><button className="icon-button" type="button" onClick={() => setSelectedCountry(null)}><X size={16} /></button></div><span className="eyebrow">COUNTRY PROFILE</span><h2>{selectedCountry.name}</h2><RiskBadge level={selectedCountry.risk} language="en" /><div className="detail-stat"><strong>{selectedCountry.cases.toLocaleString()}</strong><span>reported signals</span></div><div className="detail-bars"><div><span>Phishing</span><i style={{ width: '78%' }} /></div><div><span>Bank fraud</span><i style={{ width: '56%' }} /></div><div><span>Social engineering</span><i style={{ width: '68%' }} /></div></div><div className="detail-note"><AlertTriangle size={15} /><span>Cross-border activity detected in 3 nearby nodes.</span></div><button className="primary-button full" type="button">Open country intelligence <ArrowUpRight size={14} /></button></> : <div className="empty-state small"><div className="empty-icon"><Map size={22} /></div><h3>Select a country node</h3><p>Choose one of the five Central Asian nodes to see its threat profile.</p></div>}</aside></div></>;
}

function PlusIcon() { return <span className="control-glyph">+</span>; }
function MinusIcon() { return <span className="control-glyph">−</span>; }
function LayersIcon() { return <span className="layers-glyph"><i /><i /><i /></span>; }

function NewsWorkspace() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const refresh = () => { setLoading(true); setMessage('Refreshing approved public sources...'); window.setTimeout(() => { setLoading(false); setMessage('No live source connector is enabled in this demonstration workspace.'); }, 900); };
  return <><SectionHeading eyebrow="SOURCE MONITOR / VERIFIED FEEDS" title="Cyber News" description="A source-aware news workspace. Unavailable feeds stay visible as unavailable instead of being replaced with invented stories." action={<button className="secondary-button" type="button" onClick={refresh}><RefreshCw size={14} className={loading ? 'spin' : ''} />Refresh sources</button>} />{message && <div className="info-banner"><Radio size={16} />{message}</div>}<div className="news-layout"><div className="panel news-empty-panel"><div className="news-radar"><div /><div /><div /><Newspaper size={32} /></div><span className="eyebrow">LIVE SOURCE GATEWAY</span><h2>Approved feeds are not connected</h2><p>This workspace is ready for official CERT, police, central bank and international sources. It will not display fabricated articles while a feed is unavailable.</p><div className="source-list"><span><Building2 size={15} /> Government & CERT</span><span><Globe2 size={15} /> Regional media</span><span><ShieldCheck size={15} /> Threat intelligence</span></div><button className="primary-button" type="button" onClick={refresh}><Play size={14} />Check source status</button></div><div className="news-side"><div className="panel news-category-panel"><span className="eyebrow">CATEGORIES</span>{['Central Asia', 'Cybersecurity', 'Police & CERT', 'Fraud campaigns', 'AI & Deepfake', 'Banking security'].map((category, index) => <button type="button" key={category} onClick={refresh}><span className={`category-dot dot-${index}`} />{category}<ChevronRight size={14} /></button>)}</div><div className="panel source-note"><ShieldCheck size={17} /><div><strong>Source discipline</strong><p>Every publication will carry its origin, timestamp and confidence level.</p></div></div></div></div></>;
}

function RegionalWorkspace({ language }: { language: Language }) {
  return <><SectionHeading eyebrow="REGIONAL INTELLIGENCE / COMPARATIVE VIEW" title="Regional Intelligence" description="A shared lens for spotting synchronized campaigns across Central Asia." action={<button className="secondary-button" type="button"><FileBarChart size={14} />Generate regional brief</button>} /><div className="regional-hero panel"><div><span className="eyebrow">CAMPAIGN CLUSTER / CA-27</span><h2>Social engineering signals are converging across 4 states</h2><p>Demonstration correlation shows similar language, delivery channels and escalation patterns. Confirmed publication requires analyst review.</p></div><div className="cluster-orbit"><div className="orbit-center"><Network size={20} /></div>{countries.slice(0, 4).map((country, index) => <span key={country.id} className={`cluster-node cluster-${index}`}>{country.short}</span>)}</div></div><div className="regional-grid"><div className="panel table-panel"><div className="panel-heading"><div><span className="eyebrow">COMPARATIVE POSTURE</span><h2>Five-state overview</h2></div><span className="chart-period">DEMO LAYER</span></div><div className="regional-table">{countries.map((country) => <div className="regional-row" key={country.id}><div className="country-cell"><span className="mini-code" style={{ color: country.color }}>{country.short}</span><div><strong>{country.name}</strong><small>{country.cases} signals / 30 days</small></div></div><div className="regional-risk"><span className="bar-track"><i className={`bar-${country.risk}`} style={{ width: `${Math.min(country.cases / 14, 100)}%` }} /></span><RiskBadge level={country.risk} language={language} /></div><button className="icon-button" type="button"><ChevronRight size={15} /></button></div>)}</div></div><div className="panel cluster-list"><div className="panel-heading"><div><span className="eyebrow">CROSS-BORDER CLUSTERS</span><h2>Shared indicators</h2></div><Network size={17} className="cyan-icon" /></div>{[{ name: 'Urgent bank call language', nodes: 'UZ · KZ · KG', confidence: 'High' }, { name: 'Investment funnel domains', nodes: 'UZ · TJ · TM', confidence: 'Medium' }, { name: 'Delivery APK campaign', nodes: 'UZ · KZ', confidence: 'High' }].map((cluster) => <div className="cluster-row" key={cluster.name}><span className="cluster-symbol"><Network size={14} /></span><div><strong>{cluster.name}</strong><small>{cluster.nodes}</small></div><span className="confidence">{cluster.confidence}</span></div>)}</div></div></>;
}

function AcademyWorkspace() {
  const [question, setQuestion] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const current = quizQuestions[question];
  const choose = (index: number) => { if (selected !== null) return; setSelected(index); if (index === current.correct) setScore((value) => value + 1); };
  const next = () => { setQuestion((value) => (value + 1) % quizQuestions.length); setSelected(null); if (question === quizQuestions.length - 1) setScore(0); };
  return <><SectionHeading eyebrow="LEARNING LAB / SOCIAL ENGINEERING" title="Cyber Academy" description="Build practical habits through short scenarios based on common regional fraud patterns." action={<div className="academy-progress"><span>MODULE 01</span><div><i style={{ width: `${((question + 1) / quizQuestions.length) * 100}%` }} /></div><strong>{question + 1}/{quizQuestions.length}</strong></div>} /><div className="academy-layout"><div className="panel lesson-panel"><div className="lesson-illustration"><GraduationCap size={54} /><span className="lesson-orbit orbit-1" /><span className="lesson-orbit orbit-2" /></div><span className="eyebrow">INTERACTIVE SCENARIO</span><h2>Pause. Verify. Protect.</h2><p>Practice recognizing urgency, secrecy and requests for money or access before they become an incident.</p><div className="lesson-points"><span><ShieldCheck size={14} />Spot manipulation</span><span><LockKeyhole size={14} />Protect credentials</span><span><Headphones size={14} />Verify by voice</span></div></div><div className="panel quiz-panel"><div className="quiz-top"><span className="eyebrow">SCENARIO {String(question + 1).padStart(2, '0')}</span><span className="score-chip"><Sparkles size={13} /> Score {score}</span></div><h2>{current.question}</h2><div className="quiz-options">{current.answers.map((answer, index) => <button type="button" key={answer} className={`quiz-option ${selected !== null && index === current.correct ? 'correct' : ''} ${selected === index && index !== current.correct ? 'incorrect' : ''}`} onClick={() => choose(index)}><span>{String.fromCharCode(65 + index)}</span>{answer}{selected !== null && index === current.correct && <Check size={16} />}</button>)}</div>{selected !== null && <div className={`quiz-feedback ${selected === current.correct ? 'correct' : 'incorrect'}`}><span>{selected === current.correct ? 'Correct decision' : 'Review this decision'}</span><p>{current.explanation}</p><button className="primary-button" type="button" onClick={next}>{question === quizQuestions.length - 1 ? 'Restart module' : 'Next scenario'} <ChevronRight size={14} /></button></div>}</div></div></>;
}

function RegistryWorkspace({ language }: { language: Language }) {
  const [query, setQuery] = useState('');
  const indicators = [{ type: 'DOMAIN', value: 'secure-pay.example.invalid', source: 'Demonstration record', confidence: 'High', checked: '21 Dec 2026' }, { type: 'PHONE', value: '+998 ** *** 4821', source: 'Citizen reports', confidence: 'Medium', checked: '20 Dec 2026' }, { type: 'HANDLE', value: '@investment_support_demo', source: 'Analyst synthesis', confidence: 'Medium', checked: '19 Dec 2026' }, { type: 'URL', value: 'delivery-check.example.invalid', source: 'Automated signal', confidence: 'Low', checked: '18 Dec 2026' }];
  const filtered = indicators.filter((indicator) => indicator.value.toLowerCase().includes(query.toLowerCase()));
  return <><SectionHeading eyebrow="INDICATOR CATALOG / PRIVACY-SAFE" title="Cyber Registry" description="A confidence-aware catalog. Personal data is masked and demonstration indicators are clearly labeled." action={<button className="secondary-button" type="button"><FileBarChart size={14} />Export view</button>} /><div className="registry-toolbar panel"><div className="registry-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search domain, number or handle" /></div><div className="registry-filters"><button type="button" className="active">All types</button><button type="button">Domains</button><button type="button">Phones</button><button type="button">Accounts</button></div></div><div className="panel registry-panel"><div className="registry-head"><span>Type</span><span>Indicator</span><span>Source</span><span>Confidence</span><span>Last checked</span></div>{filtered.map((indicator) => <div className="registry-row" key={indicator.value}><span className="indicator-type">{indicator.type}</span><strong>{indicator.value}</strong><span>{indicator.source}</span><span className={`confidence-pill confidence-${indicator.confidence.toLowerCase()}`}>{indicator.confidence}</span><time>{indicator.checked}</time></div>)}{!filtered.length && <div className="empty-state small"><Search size={20} /><span>No matching indicators.</span></div>}</div><div className="privacy-banner"><LockKeyhole size={16} /><div><strong>Privacy guardrail</strong><span>Only masked or non-personal indicators are visible in this public intelligence layer. Source and verification status always travel with the record.</span></div></div></>;
}

function AuthPanel({ onAuthenticated }: { onAuthenticated: (user: AuthUser) => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setMessage('');
    if (!supabase) { setMessage('Secure identity service is not available in this environment.'); setBusy(false); return; }
    const result = mode === 'login' ? await supabase.auth.signInWithPassword({ email, password }) : await supabase.auth.signUp({ email, password });
    if (result.error) setMessage('Unable to verify this account. Check the details and try again.');
    else if (result.data.user) onAuthenticated(result.data.user);
    setBusy(false);
  };
  return <div className="auth-card panel"><div className="auth-icon"><KeyRound size={24} /></div><span className="eyebrow">RESTRICTED WORKSPACE</span><h2>{mode === 'login' ? 'Sign in to administration' : 'Create an operator account'}</h2><p>Access to case review and system controls requires a verified organizational account.</p><form onSubmit={submit}><label>Work email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="operator@organization.org" /></label><label>Password<input type="password" minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" /></label>{message && <div className="form-error"><AlertCircle size={15} />{message}</div>}<button className="primary-button full" disabled={busy} type="submit"><LogIn size={15} />{busy ? 'Verifying...' : mode === 'login' ? 'Sign in' : 'Create account'}</button></form><button className="auth-switch" type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>{mode === 'login' ? 'Need an account? Create one' : 'Already registered? Sign in'}</button></div>;
}

function AdminWorkspace({ session, setSession }: { session: AuthUser | null; setSession: (user: AuthUser | null) => void }) {
  if (!session) return <><SectionHeading eyebrow="SYSTEM / ACCESS CONTROL" title="Administration" description="A protected workspace for case review, publication and access governance." /><AuthPanel onAuthenticated={setSession} /></>;
  return <><SectionHeading eyebrow="SYSTEM / ACCESS CONTROL" title="Administration" description="Operator workspace is connected. Role permissions are read from the organization identity layer." action={<button className="secondary-button" type="button" onClick={() => { supabase?.auth.signOut(); setSession(null); }}><LogOut size={14} />Sign out</button>} /><div className="admin-banner panel"><div className="admin-avatar"><UsersRound size={22} /></div><div><span className="eyebrow">AUTHENTICATED OPERATOR</span><h2>{session.email}</h2><p>Role: <strong>{String(session.app_metadata?.role ?? 'Pending role assignment')}</strong> · MFA recommended for privileged access.</p></div><span className="status-live">SESSION ACTIVE</span></div><div className="admin-grid"><div className="panel admin-module"><div className="module-icon cyan"><ClipboardCheck size={18} /></div><h3>Case review queue</h3><strong>18</strong><p>Reports awaiting operator triage.</p><button className="text-button" type="button">Open queue <ArrowUpRight size={13} /></button></div><div className="panel admin-module"><div className="module-icon amber"><Newspaper size={18} /></div><h3>Publication drafts</h3><strong>06</strong><p>Warnings pending source verification.</p><button className="text-button" type="button">Review drafts <ArrowUpRight size={13} /></button></div><div className="panel admin-module"><div className="module-icon green"><Activity size={18} /></div><h3>Audit activity</h3><strong>142</strong><p>Actions recorded in the last 24 hours.</p><button className="text-button" type="button">View audit log <ArrowUpRight size={13} /></button></div></div><div className="panel roles-panel"><div className="panel-heading"><div><span className="eyebrow">ROLE MODEL</span><h2>Access levels</h2></div><LockKeyhole size={16} className="cyan-icon" /></div>{['Super Administrator', 'Administrator', 'Regional Analyst', 'Country Moderator', 'Incident Operator', 'News Editor', 'Read-only Analyst'].map((role, index) => <div className="role-row" key={role}><span className="role-index">0{index + 1}</span><strong>{role}</strong><span>{index < 2 ? 'All regions' : index < 5 ? 'Assigned scope' : 'Read-only'}</span><span className="role-status"><Check size={13} /> Defined</span></div>)}</div></>;
}

function SettingsWorkspace({ language, setLanguage, theme, setTheme, reducedMotion, setReducedMotion }: { language: Language; setLanguage: (language: Language) => void; theme: Theme; setTheme: (theme: Theme) => void; reducedMotion: boolean; setReducedMotion: (value: boolean) => void }) {
  return <><SectionHeading eyebrow="SYSTEM / LOCAL PREFERENCES" title="System settings" description="Tune the workspace without reloading the application." /><div className="settings-grid"><div className="panel settings-section"><div className="settings-icon"><Globe2 size={18} /></div><div><span className="eyebrow">INTERFACE LANGUAGE</span><h2>Language</h2><p>All navigation and workspace labels update instantly.</p></div><div className="segmented three"><button className={language === 'ru' ? 'active' : ''} type="button" onClick={() => setLanguage('ru')}>Русский</button><button className={language === 'uz' ? 'active' : ''} type="button" onClick={() => setLanguage('uz')}>O‘zbekcha</button><button className={language === 'en' ? 'active' : ''} type="button" onClick={() => setLanguage('en')}>English</button></div></div><div className="panel settings-section"><div className="settings-icon"><Sun size={18} /></div><div><span className="eyebrow">APPEARANCE</span><h2>Workspace theme</h2><p>Dark mode is optimized for long monitoring sessions.</p></div><div className="segmented two"><button className={theme === 'dark' ? 'active' : ''} type="button" onClick={() => setTheme('dark')}><Moon size={14} />{getCopy(language, 'dark')}</button><button className={theme === 'light' ? 'active' : ''} type="button" onClick={() => setTheme('light')}><Sun size={14} />{getCopy(language, 'light')}</button></div></div><div className="panel settings-section"><div className="settings-icon"><SlidersHorizontal size={18} /></div><div><span className="eyebrow">ACCESSIBILITY</span><h2>Reduced motion</h2><p>Disable intensive transitions and ambient movement.</p></div><button className={`toggle ${reducedMotion ? 'on' : ''}`} type="button" aria-pressed={reducedMotion} onClick={() => setReducedMotion(!reducedMotion)}><span /></button></div><div className="panel settings-section"><div className="settings-icon"><Bell size={18} /></div><div><span className="eyebrow">ALERT DELIVERY</span><h2>Workspace notifications</h2><p>Critical warnings remain visible in the alert queue.</p></div><button className="toggle on" type="button" aria-pressed="true"><span /></button></div></div></>;
}

function ProfileWorkspace({ session, onNavigate }: { session: AuthUser | null; onNavigate: (screen: Screen) => void }) {
  return <><SectionHeading eyebrow="SYSTEM / OPERATOR IDENTITY" title="User profile" description="Your local workspace identity and notification preferences." action={!session && <button className="secondary-button" type="button" onClick={() => onNavigate('admin')}><LogIn size={14} />Sign in</button>} /><div className="profile-layout"><div className="panel profile-card"><div className="profile-avatar">AS</div><span className="eyebrow">WORKSPACE OPERATOR</span><h2>{session?.email ?? 'Guest analyst'}</h2><p>{session ? 'Authenticated identity' : 'Limited public intelligence access'}</p><div className="profile-tags"><span><ShieldCheck size={13} /> Verified workspace</span><span><Globe2 size={13} /> Central Asia scope</span></div></div><div className="panel profile-preferences"><div className="panel-heading"><div><span className="eyebrow">ACTIVITY PREFERENCES</span><h2>Workspace behavior</h2></div><Settings size={17} className="cyan-icon" /></div>{[['Default landing view', 'Command center'], ['Notification priority', 'Critical + high'], ['Data layer', 'Demonstration + public'], ['Session security', session ? 'Authenticated' : 'Guest mode']].map(([label, value]) => <div className="preference-row" key={label}><span>{label}</span><strong>{value}</strong><ChevronRight size={14} /></div>)}</div></div></>;
}

function App() {
  const [splash, setSplash] = useState(true);
  const [screen, setScreen] = useState<Screen>('command');
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('csca-language') as Language) || 'en');
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('csca-theme') as Theme) || 'dark');
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem('csca-motion') === 'reduced');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [session, setSession] = useState<AuthUser | null>(null);

  useEffect(() => { localStorage.setItem('csca-language', language); }, [language]);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSession(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => { (async () => setSession(nextSession?.user ?? null))(); });
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); } if (event.key === 'Escape') setMobileMenu(false); };
    window.addEventListener('keydown', handleKeyDown); return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigate = (next: Screen) => { setScreen(next); setMobileMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const content = useMemo(() => {
    if (screen === 'command') return <CommandCenter language={language} onNavigate={navigate} onSelectCountry={(country) => { setSelectedCountry(country); navigate('geomap'); }} />;
    if (screen === 'check') return <CheckWorkspace language={language} onNavigate={navigate} />;
    if (screen === 'report') return <ReportWorkspace language={language} />;
    if (screen === 'alert') return <AlertWorkspace language={language} onNavigate={navigate} />;
    if (screen === 'analysis') return <AnalysisWorkspace />;
    if (screen === 'geomap') return <GeomapWorkspace selectedCountry={selectedCountry} setSelectedCountry={setSelectedCountry} />;
    if (screen === 'news') return <NewsWorkspace />;
    if (screen === 'regional') return <RegionalWorkspace language={language} />;
    if (screen === 'academy') return <AcademyWorkspace />;
    if (screen === 'registry') return <RegistryWorkspace language={language} />;
    if (screen === 'admin') return <AdminWorkspace session={session} setSession={setSession} />;
    if (screen === 'settings') return <SettingsWorkspace language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} />;
    return <ProfileWorkspace session={session} onNavigate={navigate} />;
  }, [screen, language, selectedCountry, session, theme, reducedMotion]);

  if (splash) return <SplashScreen language={language} onComplete={() => setSplash(false)} />;
  return <><Shell screen={screen} onNavigate={navigate} language={language} setLanguage={setLanguage} theme={theme} setTheme={setTheme} reducedMotion={reducedMotion} setReducedMotion={setReducedMotion} onOpenMobileMenu={() => setMobileMenu(true)} sidebarCollapsed={sidebarCollapsed} setSidebarCollapsed={setSidebarCollapsed} session={session} onSignOut={() => { supabase?.auth.signOut(); setSession(null); }} >{content}</Shell>{mobileMenu && <div className="mobile-nav-overlay" onClick={() => setMobileMenu(false)}><div className="mobile-nav-panel" onClick={(event) => event.stopPropagation()}><div className="mobile-nav-head"><strong>CYBER SHIELD <em>CA</em></strong><button className="icon-button" type="button" onClick={() => setMobileMenu(false)}><X size={18} /></button></div>{navigationGroups.flatMap((group) => group.items).map((item) => { const Icon = screenMeta[item].icon; return <button type="button" key={item} className={`mobile-nav-item ${screen === item ? 'active' : ''}`} onClick={() => navigate(item)}><Icon size={17} />{getCopy(language, item)}</button>; })}</div></div>}</>;
}

export default App;
