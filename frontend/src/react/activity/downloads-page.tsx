import { Page } from '../components/page';
import { PtActivity } from '../pt/tasks';
import { DownloadsPanel } from './downloads-panel';

/** 独立下载页保留旧磁力任务与异常核对入口。后台任务不再订阅这些查询。 */
export function DownloadsPage() {
  return <Page>
    <PtActivity />
    <DownloadsPanel />
  </Page>;
}
