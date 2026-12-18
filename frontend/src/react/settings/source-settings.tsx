/** 订阅与刮削设置保留通用站点入口，创作者平台凭据不再参与页面挂载。 */
import { ButtonLink } from '@/components/base/buttons/button';
import type { ConfigurationGroupProps } from '../bundle';
import { PtSubscriptions } from '../pt/subscriptions/subscriptions';
import { PtConnections } from '../pt/settings';
import { ConfigurationContents } from './configuration-contents';
import { EntryLinksForm } from './entry-links-settings';
import { IndexerSettings } from './indexer-settings';
import { ScrapingBrowserSettings, useScrapingBrowser } from './scraping-browser-settings';
import { FeedPreferenceRows } from './service-preferences';
import { WantSearchSettings } from './want-search-settings';
import { CoverFallbackSettings } from './cover-fallback-settings';
import { t } from '../../i18n';

export function SourceSettings({ data, receipt, active, issues }: ConfigurationGroupProps & { active: boolean }) {
  const browser = useScrapingBrowser(active);
  return <>
    {issues}
    <ConfigurationContents entries={[
      { id: 'pt-connections', label: t('manage:pt.connections'), content: <>{active && <PtConnections />}</> },
      { id: 'pt-subscriptions', label: t('manage:pt.subscriptions'), content: <>{active && <PtSubscriptions />}</> },
      { id: 'sources-credentials', label: t('settings:sourceSettings.sourcesLink'), content:
        <div data-guide-target="sources"><ButtonLink href="/sources" variant="secondary">{t('settings:sourceSettings.sourcesLink')}</ButtonLink></div> },
      { id: 'sources-follow-fetch', label: t('settings:followFetch.title'), content: <FeedPreferenceRows /> },
      (browser.data?.browser_available || browser.isError) && { id: 'sources-scraping-browser', label: t('settings:scrapingBrowser.title'), content: <ScrapingBrowserSettings sources={browser} receipt={receipt} /> },
      { id: 'sources-covers', label: t('settings:coverFallback.title'), content: <CoverFallbackSettings receipt={receipt} /> },
      data.entry_links && { id: 'sources-entry-links', label: t('settings:entryLinks.title'),
        content: <EntryLinksForm initial={data.entry_links} receipt={receipt} /> },
      { id: 'sources-indexers', label: t('settings:indexers.title'), content: <IndexerSettings receipt={receipt} /> },
      { id: 'sources-want-search', label: t('settings:wantSearch.title'), content: <WantSearchSettings receipt={receipt} /> },
    ]} />
  </>;
}
