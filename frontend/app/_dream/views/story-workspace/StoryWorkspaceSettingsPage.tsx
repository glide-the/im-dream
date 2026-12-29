// [Sync] 2026-12-27: Place Token distribution directly after AI models and isolate it from General.
// [Sync] 2026-12-26: add personal tokens below General preferences.
// [Sync] 2026-12-20: Reveal the current category and Work tab inside their own horizontal rails, preserving search focus and page scroll.
// [Sync] 2026-12-18: Keep source navigation bound to the currently visible list.
// [Sync] 2026-12-18: Return to the originating route and connector, support keyboard tab movement and retry ordered theme saves.
// [Sync] 2026-11-12: add external links using the original navigation, search and content surface.
import PersonalTokenSettings from './PersonalTokenSettings';
import ExternalLinksSettings from '../../components/sharing/ExternalLinksSettings';
import type {OpenShareSource} from '../../hooks/useExternalLinks';
// [Sync] 2026-10-15: add one owner memory behavior section.
// [Sync] 2026-09-14: same-origin Cookie session with in-memory CSRF; no Browser OAuth Bearer/storage.
import { useAppearancePreference } from './useAppearancePreference';
// [Input] Settings route section, existing resource/plugin managers, and the Work-owned Deck management surface.
// [Output] Settings shell with route-aware search, one Work category plus single-heading Notion and Claude MCP detail surfaces.
// [Pos] Canonical Story Workspace Settings page and Work workbench route surface.
// [Sync] 2026-08-17: localize the complete Settings shell and Work surface; render one locale at a time.
// [Sync] 2026-08-20: host the actor-owned Claude MCP detail projection beside the Notion detail page.
// [Sync] 2026-08-29: let the Notion detail own its sole h1 and long-page hierarchy instead of wrapping it in a duplicate SettingsSection header.
// [Sync] 2026-08-31: constrain connector details to Work / Resources so stale
//                    detail state cannot override another Settings category.
// [Sync] 2026-09-16: search the complete Settings route index, including Work tabs and MCP/Notion aliases.
// [Sync] 2026-09-17: expose Deck Workflow and Claude Code plugin managers together under Work / Plugins.
/* eslint-disable react-refresh/only-export-components -- route metadata helpers intentionally share this page module. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FaArrowLeft, FaBriefcase, FaCog, FaCoins, FaDatabase, FaInfoCircle, FaKey, FaPuzzlePiece, FaRobot, FaSearch } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import MemoryBehaviorSettings from './MemoryBehaviorSettings';
import AboutView from '../../components/AboutView';
import { IconMonitor, IconMoon, IconSun } from '../../components/chat/Icons';
import ClaudeMcpServerDetailPage from '../../components/claude-mcp/ClaudeMcpServerDetailPage';
import ClaudePluginAdminPage from '../../components/claude-plugin-admin/ClaudePluginAdminPage';
import PluginAdminPage from '../../components/plugin-admin/PluginAdminPage';
import ConnectorNotionDetailPage from '../../components/dashboard/ConnectorNotionDetailPage';
import ConnectorSettingsSection from '../../components/dashboard/ConnectorSettingsSection';
import ModelConfigSection from '../../components/dashboard/ModelConfigSection';

import { moveTabFocus } from '../../utils/tabKeyboard';
import type { ConnectorReturn } from '../../components/dashboard/connectorReturn';
import type { StoryWorkspaceStaticRoute } from '../../router/storyWorkspacePath';
import { getThemeMode, onThemeChange, setThemeMode, type ThemeMode } from '../../utils/theme';
import { StoryWorkspaceSubscriptionPage } from './StoryWorkspaceSubscriptionPage';
import {
  filterStoryWorkspaceSettingsNavigation,
  STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS,
} from './storyWorkspaceSettingsSearch';
import './StoryWorkspaceSettingsPage.css';

export type StoryWorkspaceSettingsSection =
  | 'settings'
  | 'settings-work'
  | 'settings-resources'
  | 'settings-plugins'
  | 'settings-external-links'
  | 'settings-behavior'
  | 'settings-model'
  | 'settings-tokens'
  | 'settings-about'
  | 'settings-subscription';

export interface StoryWorkspaceSettingsPageProps {
  activeSection: StoryWorkspaceSettingsSection;
  isMobile?: boolean;
  currentLanguage: string;
  languageCodes: readonly string[];
  onLanguageChange: (code: string) => void;
  showEnergyBar: boolean;
  onEnergyBarChange: () => void;
  connectorSettingsFocusNonce?: number;
  showNotionConnectorDetail?: boolean;
  claudeMcpDetailServerName?: string | null;
  onOpenNotionDetail?: () => void;
  onCloseNotionDetail?: () => void;
  onOpenClaudeMcpDetail?: (serverName: string) => void;
  onCloseClaudeMcpDetail?: () => void;
  onNavigate: (path: string) => void;
  onBackToApp?: () => void;
  workDeckContent?: ReactNode;
  onOpenShareSource?: OpenShareSource;
}

export type StoryWorkspaceWorkTab = 'deck' | 'resources' | 'plugins';

export function storyWorkspaceWorkTabForSection(
  activeSection: StoryWorkspaceSettingsSection,
  search = typeof window === 'undefined' ? '' : window.location.search,
): StoryWorkspaceWorkTab {
  if (activeSection === 'settings-resources') return 'resources';
  if (activeSection === 'settings-plugins') return 'plugins';
  const candidate = new URLSearchParams(search).get('tab');
  return candidate === 'resources' || candidate === 'plugins' ? candidate : 'deck';
}

interface SettingsNavItem {
  id: StoryWorkspaceSettingsSection;
  label: string;
  icon: typeof FaCog;
  path: string;
  searchKeys: readonly string[];
}

function revealSettingsSelection(rail: HTMLElement | null) {
  const selected = rail?.querySelector<HTMLElement>(':scope > [aria-current="page"], :scope > [aria-selected="true"]');
  if (!rail || !selected) return;

  const reveal = () => {
    if (rail.scrollWidth <= rail.clientWidth) return;
    // Arrow keys may focus another tab before Enter activates it.
    const item = rail.querySelector<HTMLElement>(':scope > button:focus-visible') ?? selected;
    const bounds = rail.getBoundingClientRect();
    const button = item.getBoundingClientRect();
    if (button.left < bounds.left) rail.scrollLeft += Math.floor(button.left - bounds.left);
    else if (button.right > bounds.right) rail.scrollLeft += Math.ceil(button.right - bounds.right);
  };
  reveal();
  const observer = new ResizeObserver(reveal);
  observer.observe(rail);
  // A translated or newly loaded label can move every following item.
  for (const button of rail.querySelectorAll(':scope > button')) observer.observe(button);
  return () => observer.disconnect();
}

const THEME_OPTIONS: { mode: ThemeMode; labelKey: string; Icon: typeof IconSun }[] = [
  { mode: 'light', labelKey: 'settings.workspace.theme.options.light', Icon: IconSun },
  { mode: 'system', labelKey: 'settings.workspace.theme.options.system', Icon: IconMonitor },
  { mode: 'dark', labelKey: 'settings.workspace.theme.options.dark', Icon: IconMoon },
];

function AppearanceThemeSetting() {
  const { t } = useTranslation();
  const [theme, setTheme] = useState<ThemeMode>(() => getThemeMode());

  useEffect(() => {
    const unsubscribe = onThemeChange((_resolved, mode) => setTheme(mode));
    return () => { unsubscribe(); };
  }, []);

  const { failure, selectTheme } = useAppearancePreference(setThemeMode, fetch);

  return (
    <div className="story-workspace-settings__theme-field">
      <strong id="story-workspace-theme-label">{t('settings.workspace.theme.label')}</strong>
      <p>{t('settings.workspace.theme.description')}</p>
      <div aria-labelledby="story-workspace-theme-label" className="story-workspace-settings__theme-options" role="group">
        {THEME_OPTIONS.map(({ mode, labelKey, Icon }) => {
          const isActive = theme === mode;
          return (
            <button
              aria-pressed={isActive}
              className={`story-workspace-settings__theme-button${isActive ? ' is-active' : ''}`}
              key={mode}
              onClick={() => selectTheme(mode)}
              type="button"
            >
              <Icon />
              <span>{t(labelKey)}</span>
            </button>
          );
        })}
      </div>
      {failure && (
        <div className="story-workspace-settings__theme-error">
          <span role="alert">{t(`settings.workspace.preferences.${failure.message}`)}</span>
          <button className="story-workspace-settings__theme-button" onClick={() => selectTheme(failure.mode)} type="button">
            {t('settings.workspace.preferences.retry')}
          </button>
        </div>
      )}
    </div>
  );
}

function SettingsSection({
  id,
  focusOnEntry = false,
  title,
  description,
  children,
}: {
  id: string;
  focusOnEntry?: boolean;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!focusOnEntry) return;
    heading.current?.scrollIntoView({ block: 'start' });
    heading.current?.focus({ preventScroll: true });
  }, [focusOnEntry]);
  return (
    <section aria-labelledby={`${id}-title`} className="story-workspace-settings__section" id={id}>
      <header className="story-workspace-settings__section-header">
        <h2 id={`${id}-title`} ref={heading} tabIndex={focusOnEntry ? -1 : undefined}>{title}</h2>
        {description ? <p>{description}</p> : null}
      </header>
      {children}
    </section>
  );
}

export function StoryWorkspaceSettingsPage({
  activeSection,
  isMobile = false,
  currentLanguage,
  languageCodes,
  onLanguageChange,
  showEnergyBar,
  onEnergyBarChange,
  connectorSettingsFocusNonce = 0,
  showNotionConnectorDetail = false,
  claudeMcpDetailServerName = null,
  onOpenNotionDetail,
  onCloseNotionDetail,
  onOpenClaudeMcpDetail,
  onCloseClaudeMcpDetail,
  onNavigate,
  onBackToApp,
  workDeckContent = null,
  onOpenShareSource,
}: StoryWorkspaceSettingsPageProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const isWorkSection = activeSection === 'settings-work'
    || activeSection === 'settings-resources'
    || activeSection === 'settings-plugins';
  const workTab = storyWorkspaceWorkTabForSection(activeSection);
  const canShowResourceDetail = isWorkSection && workTab === 'resources';
  const resourceReturn = useRef<ConnectorReturn | null>(null);
  useEffect(() => {
    if (!canShowResourceDetail) resourceReturn.current = null;
  }, [canShowResourceDetail]);
  const workTabs = [
    { id: 'deck' as const, label: t('settings.workspace.work.tabs.deck'), icon: FaBriefcase },
    { id: 'resources' as const, label: t('settings.workspace.work.tabs.resources'), icon: FaDatabase },
    { id: 'plugins' as const, label: t('settings.workspace.work.tabs.plugins'), icon: FaPuzzlePiece },
  ];
  const navItems = useMemo<SettingsNavItem[]>(() => [
    {
      id: 'settings', label: t('settings.workspace.navigation.general'), icon: FaCog,
      path: '/story-workspace/settings',
      searchKeys: [...STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS.settings, t('settings.workspace.navigation.general'), t('settings.workspace.general.description'), t('settings.workspace.languageLabel'), t('settings.workspace.theme.label'), t('settings.workspace.energy.label')],
    },
    {
      id: 'settings-subscription', label: t('settings.workspace.navigation.subscription'), icon: FaCoins,
      path: '/story-workspace/subscription',
      searchKeys: [...STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-subscription'], t('settings.workspace.navigation.subscription')],
    },
    {
      id: 'settings-work', label: t('settings.workspace.navigation.work'), icon: FaBriefcase,
      path: '/story-workspace/settings/work',
      searchKeys: [...STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-work'], t('settings.workspace.navigation.work'), t('settings.workspace.work.tabs.deck'), t('settings.workspace.work.description')],
    },
    {id: 'settings-external-links', label: t('externalShare.title'), icon: FaCog, path: '/story-workspace/settings/external-links', searchKeys: STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-external-links']},
    {
      id: 'settings-behavior', label: t('settings.workspace.navigation.behavior', { defaultValue: currentLanguage.startsWith('zh') ? '记忆回应' : 'Memory responses' }), icon: FaCog,
      path: '/story-workspace/settings/behavior',
      searchKeys: STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-behavior'],
    },
    {
      id: 'settings-model', label: t('settings.workspace.navigation.model'), icon: FaRobot,
      path: '/story-workspace/settings/model',
      searchKeys: [...STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-model'], t('settings.workspace.navigation.model'), t('settings.workspace.model.title'), t('settings.workspace.model.description')],
    },
    {
      id: 'settings-tokens', label: t('settings.workspace.navigation.tokens'), icon: FaKey,
      path: '/story-workspace/settings/tokens',
      searchKeys: [...STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-tokens'], t('settings.workspace.navigation.tokens')],
    },
    {
      id: 'settings-about', label: t('settings.workspace.navigation.about'), icon: FaInfoCircle,
      path: '/story-workspace/settings/about',
      searchKeys: [...STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-about'], t('settings.workspace.navigation.about'), t('settings.workspace.about.title'), t('settings.workspace.about.description')],
    },
  ], [t, currentLanguage]);
  const searchableNavItems = useMemo<SettingsNavItem[]>(() => [
    ...navItems.map(item => item.id === 'settings-work' ? {
      ...item,
      label: `${item.label} · ${t('settings.workspace.work.tabs.deck')}`,
    } : item),
    {
      id: 'settings-resources', label: t('settings.workspace.work.tabs.resources'), icon: FaDatabase,
      path: '/story-workspace/settings/work?tab=resources',
      searchKeys: [...STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-resources'], t('settings.workspace.work.tabs.resources')],
    },
    {
      id: 'settings-plugins', label: t('settings.workspace.work.tabs.plugins'), icon: FaPuzzlePiece,
      path: '/story-workspace/settings/work?tab=plugins',
      searchKeys: [...STORY_WORKSPACE_SETTINGS_STATIC_SEARCH_KEYS['settings-plugins'], t('settings.workspace.work.tabs.plugins')],
    },
  ], [navItems, t]);
  const hasSearch = searchQuery.trim().length > 0;
  const filteredNavItems = hasSearch
    ? filterStoryWorkspaceSettingsNavigation(searchableNavItems, searchQuery)
    : navItems;

  const currentCategory = !isWorkSection ? activeSection
    : !hasSearch || workTab === 'deck' ? 'settings-work'
    : workTab === 'plugins' ? 'settings-plugins' : 'settings-resources';
  const categoryRail = useRef<HTMLElement>(null);
  const workRail = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => revealSettingsSelection(categoryRail.current), [currentCategory, searchQuery, currentLanguage]);
  useLayoutEffect(() => revealSettingsSelection(workRail.current), [
    isWorkSection, workTab, currentLanguage, showNotionConnectorDetail, claudeMcpDetailServerName,
  ]);

  const workPanel = workTab === 'resources' ? (
    <ConnectorSettingsSection
      returnTo={resourceReturn}
      focusNonce={connectorSettingsFocusNonce}
      isMobile={isMobile}
      onOpenNotionDetail={onOpenNotionDetail}
      onOpenClaudeMcpDetail={onOpenClaudeMcpDetail}
    />
  ) : workTab === 'plugins' ? (
    <div className="story-workspace-work__plugin-stack">
      <PluginAdminPage isMobile={isMobile} />
      <ClaudePluginAdminPage />
    </div>
  ) : workDeckContent;

  const content = canShowResourceDetail && claudeMcpDetailServerName ? (
    <SettingsSection
      id="settings-claude-mcp-detail"
      focusOnEntry
      title="Claude MCP"
      description="查看连接身份、可用能力和 Chat 可访问的工具。"
    >
      <ClaudeMcpServerDetailPage
        serverName={claudeMcpDetailServerName}
        onBack={onCloseClaudeMcpDetail ?? (() => undefined)}
        isMobile={isMobile}
      />
    </SettingsSection>
  ) : canShowResourceDetail && showNotionConnectorDetail ? (
    <div id="settings-resource-detail">
      <ConnectorNotionDetailPage onBack={onCloseNotionDetail ?? (() => undefined)} isMobile={isMobile} />
    </div>
  ) : isWorkSection ? (
    <section aria-labelledby="story-workspace-work-title" className="story-workspace-work" id="settings-work">
      <header className="story-workspace-work__header">
        <h2 id="story-workspace-work-title">{t('settings.workspace.work.title')}</h2>
        <p>{t('settings.workspace.work.description')}</p>
      </header>
      <div className="story-workspace-work__toolbar">
        <div ref={workRail} aria-label={t('settings.workspace.work.tabsLabel')} className="story-workspace-work__tabs" onKeyDown={moveTabFocus} role="tablist">
          {workTabs.map(({ id, label, icon: Icon }) => (
            <button
              aria-controls={`story-workspace-work-panel-${id}`}
              aria-selected={workTab === id}
              className={workTab === id ? 'is-active' : undefined}
              id={`story-workspace-work-tab-${id}`}
              key={id}
              onClick={() => onNavigate(`/story-workspace/settings/work?tab=${id}`)}
              role="tab"
              tabIndex={workTab === id ? 0 : -1}
              type="button"
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div
        aria-labelledby={`story-workspace-work-tab-${workTab}`}
        className="story-workspace-work__panel"
        id={`story-workspace-work-panel-${workTab}`}
        role="tabpanel"
      >
        {workPanel}
      </div>
    </section>
  ) : activeSection === 'settings-model' ? (
    <SettingsSection
      id="settings-model"
      title={t('settings.workspace.model.title')}
      description={t('settings.workspace.model.description')}
    >
      <div className="story-workspace-settings__card"><ModelConfigSection /></div>
    </SettingsSection>
  ) : activeSection === 'settings-tokens' ? (
    <SettingsSection id="settings-tokens" title={t('settings.workspace.navigation.tokens')}>
      <PersonalTokenSettings />
    </SettingsSection>
  ) : activeSection === 'settings-external-links' ? (
    <ExternalLinksSettings onOpenSource={onOpenShareSource}/>
  ) : activeSection === 'settings-behavior' ? (
    <MemoryBehaviorSettings />
  ) : activeSection === 'settings-subscription' ? (
    <StoryWorkspaceSubscriptionPage />
  ) : activeSection === 'settings-about' ? (
    <SettingsSection
      id="settings-about"
      title={t('settings.workspace.about.title')}
      description={t('settings.workspace.about.description')}
    >
      <div className="story-workspace-settings__card"><AboutView /></div>
    </SettingsSection>
  ) : (
    <SettingsSection
      id="settings-general"
      title={t('nav.settings')}
      description={t('settings.workspace.general.description')}
    >
      <div className="story-workspace-settings__card">
        <div className="story-workspace-settings__field">
          <label htmlFor="story-workspace-language">{t('settings.workspace.languageLabel')}</label>
          <p>{t('settings.language.description')}</p>
          <div className="story-workspace-settings__language-options" id="story-workspace-language">
            {languageCodes.map((code) => {
              const isActive = currentLanguage === code;
              return (
                <button
                  aria-pressed={isActive}
                  className={`story-workspace-settings__language-button${isActive ? ' is-active' : ''}`}
                  key={code}
                  onClick={() => onLanguageChange(code)}
                  type="button"
                >
                  {t(`settings.language.options.${code}`)}
                </button>
              );
            })}
          </div>
          <p className="story-workspace-settings__hint">{t('settings.language.preview')}</p>
        </div>
        <AppearanceThemeSetting />
        <div className="story-workspace-settings__toggle-row">
          <div>
            <strong>{t('settings.workspace.energy.label')}</strong>
            <p>{t('settings.workspace.energy.description')}</p>
          </div>
          <button
            aria-label={t('settings.workspace.energy.toggleLabel')}
            aria-pressed={showEnergyBar}
            className={`story-workspace-settings__switch${showEnergyBar ? ' is-active' : ''}`}
            onClick={onEnergyBarChange}
            type="button"
          ><span /></button>
        </div>
      </div>
    </SettingsSection>
  );

  return (
    <div className={`story-workspace-settings${isMobile ? ' story-workspace-settings--mobile' : ''}`}>
      <aside aria-label={t('settings.workspace.aria.categories')} className="story-workspace-settings__sidebar">
        <div className="story-workspace-settings__sidebar-header">
          <button
            aria-label={t('settings.workspace.backToApp')}
            className="story-workspace-settings__back-button"
            onClick={onBackToApp ?? (() => onNavigate('/story-workspace/dream'))}
            type="button"
          >
            <FaArrowLeft aria-hidden="true" />
            <span>{t('settings.workspace.backToApp')}</span>
          </button>
          <label className="story-workspace-settings__search-label" htmlFor="story-workspace-settings-search">
            {t('settings.workspace.search.label')}
          </label>
          <div className="story-workspace-settings__search-wrap">
            <FaSearch aria-hidden="true" />
            <input
              id="story-workspace-settings-search"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={t('settings.workspace.search.placeholder')}
              type="search"
              value={searchQuery}
            />
          </div>
        </div>
        <nav ref={categoryRail} aria-label={t('settings.workspace.aria.navigation')} className="story-workspace-settings__nav">
          <span className="story-workspace-settings__nav-group">{t('settings.workspace.personal')}</span>
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const selected = item.id === currentCategory;
            return (
              <button
                aria-current={selected ? 'page' : undefined}
                className={`story-workspace-settings__nav-item${selected ? ' is-active' : ''}`}
                key={item.id}
                onClick={() => onNavigate(item.path)}
                type="button"
              >
                <Icon aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
          {filteredNavItems.length === 0 ? (
            <span className="story-workspace-settings__no-results">{t('settings.workspace.search.noResults')}</span>
          ) : null}
        </nav>
      </aside>
      <div aria-label={t('settings.workspace.aria.content')} className="story-workspace-settings__content" role="region">
        <div className="story-workspace-settings__content-inner">{content}</div>
      </div>
    </div>
  );
}

export function storyWorkspaceSettingsSectionForRoute(route: StoryWorkspaceStaticRoute): StoryWorkspaceSettingsSection {
  return route === 'settings'
    || route === 'settings-work'
    || route === 'settings-resources'
    || route === 'settings-plugins'
    || route === 'settings-external-links'
    || route === 'settings-behavior'
    || route === 'settings-model'
    || route === 'settings-tokens'
    || route === 'settings-about'
    || route === 'subscription'
    ? route === 'subscription' ? 'settings-subscription' : route
    : 'settings';
}
