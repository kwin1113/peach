/** JAV 订阅管理。人物页和手动添加共用同一份订阅列表。 */
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RiRssLine } from '@remixicon/react';

import type { FollowManageProps } from '../bundle';
import { Note } from '../components/note';
import { EmptyState } from '../components/empty-state';
import { Page } from '../components/page';
import { SortableBoardTabs } from '../components/navigation-order';
import { ExternalLink } from '../settings/section';
import { AddFeed } from './add-feed';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import { FeedSources } from './feed-sources';
import { FEEDS_KEY, fetchFeeds } from './follow-manage';
import { MeasuredReading } from './measured-reading';
import { FOLLOW_MANAGE_NAV as TABS } from './manage-route';
import { t } from '../../i18n';
import { enterPageSelection, usePageSelection } from '../components/page-selection';

type TabKey = (typeof TABS)[number][0];

const isTab = (value: unknown): value is TabKey => TABS.some(([key]) => key === value);

/** 每个实体只计算一次订阅人数，同一个人的多个来源仍能逐行管理。 */
export function FollowManagePage(props: FollowManageProps) {
  const { route, toast, readOnly, readOnlyMessage, writerUrl } = props;
  const [tab, setTab] = useState<TabKey>(isTab(props.tab) ? props.tab : 'list');
  const [feedSelected, setFeedSelected] = useState<ReadonlySet<number>>(new Set());
  usePageSelection(() => setFeedSelected(new Set()));
  useEffect(() => { if (feedSelected.size) enterPageSelection() }, [feedSelected]);

  const feeds = useQuery({ queryKey: FEEDS_KEY, queryFn: ({ signal }) => fetchFeeds(signal) });
  const subscribed = new Set((feeds.data?.sources || []).map(
    source => source.entity_id ?? `source-${source.id}`)).size;
  const empty = Boolean(feeds.data && !subscribed);

  // 订阅表格自行记忆分页与排序，切换页签后清掉旧的选中项。
  const go = (next: TabKey) => {
    setFeedSelected(new Set());
    setTab(next);
    route({ tab: next, page: 1, sort: '', dir: '' });
  };
  const openList = (id: string) => {
    if (tab !== 'list') go('list');
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    });
  };

  return (
    <Page>
      {readOnly ? (
        <Note tone="warning" title={t('follow:followManagePage.readOnly')}
          extra={writerUrl
            ? <p className="text-body-2-regular">
                <ExternalLink href={writerUrl}>{t('follow:followManagePage.goToPrimary')}</ExternalLink>
              </p>
            : undefined}>
          {readOnlyMessage}
        </Note>
      ) : null}

      <div className="inline-grid w-full grid-cols-2 gap-3 sm:gap-4" aria-label={t('follow:followManagePage.overview')}>
        <MeasuredReading field="subscriptions" accent={4} figure={feeds.data ? subscribed : undefined} failed={feeds.isError}
          onOpen={() => openList('follow-feed-list')} />
        <MeasuredReading field="releases" accent={0} figure={feeds.data ? feeds.data.unread || 0 : undefined} failed={feeds.isError} href="/jav?tab=releases" />
      </div>

      <div className="flex flex-col gap-6">
        <div data-section-nav>
          <SortableBoardTabs group="follow" label={t('follow:followManagePage.sectionTabs')} value={tab} panelPrefix="follow" sectionItems
            tabs={TABS.map(([value, label]) => ({ value, label }))} className=""
            itemClassName="cursor-pointer whitespace-nowrap" onChange={go} />
        </div>

        {tab === 'list' ? <div role="tabpanel" id="follow-panel-list" aria-labelledby="follow-tab-list" className="flex flex-col gap-4">
          {empty ? <EmptyState icon={RiRssLine} title={t('follow:feedSources.empty')}
            actions={!readOnly ? <Button variant="primary" size="small" onClick={() => go('add')}>{t('follow:followFeed.addFollow')}</Button> : undefined}>
            {t('follow:feedSources.emptyHint')}
          </EmptyState> : null}
          {/* 订阅读数负责反馈首次等待，确认有订阅或读取失败后才显示订阅区。 */}
          {!empty && (subscribed > 0 || feeds.isError) ? <div id="follow-feed-list" tabIndex={-1} className="scroll-mt-20 outline-none">
            <FeedSources readOnly={readOnly} toast={toast}
              selection={{ ids: feedSelected, onChange: setFeedSelected }} />
          </div> : null}
        </div> : null}

        {tab === 'add' ? <div role="tabpanel" id="follow-panel-add" aria-labelledby="follow-tab-add" className="flex flex-col gap-8">
          <AddFeed readOnly={readOnly} toast={toast} initialName={new URLSearchParams(location.search).get('performer') || ''}
            onAdded={() => { void feeds.refetch(); go('list') }} />
        </div> : null}
      </div>
      <div><ButtonLink variant="secondary" href="/settings/subscriptions">{t('follow:followManagePage.feedSettings')}</ButtonLink></div>
    </Page>
  );
}
