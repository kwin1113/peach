/** 单片字幕入库。打开面板只读本地状态，用户明确搜索后才发送番号。 */
import { RiClosedCaptioningLine } from '@remixicon/react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { apiGet, apiSend, errorMessage } from '../../api';
import { t } from '../../i18n';
import { ModalFrame, ModalHeader } from '../components/modal-frame';

type Choice = { token: string; title: string; language: string };
type Result = { status: string; choices?: Choice[]; enabled?: boolean; due?: number };
const root = '/api/subtitles/library';

/** 父层用作品 ID 作为组件 key，切片时丢弃旧候选，避免将结果提交给下一片。 */
export function LibrarySubtitles({ id, code }: { id: number; code: string }) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const status = useQuery({ enabled: open, queryKey: ['library-subtitles', id], retry: false,
    queryFn: ({ signal }) => apiGet<Result>(root + '?asset_id=' + id, signal) });
  const current = result ?? status.data;
  const title = t('catalog:librarySub.title');

  /** 下载只传短期票据。用户关窗不打断已受理的保存。 */
  async function submit(token?: string) {
    if (busy) return;
    setError('');
    setBusy(token ? 'saving' : 'searching');
    try {
      const next = await apiSend<Result>(root + '/' + id + (token ? '/save' : '/search'), token ? { token } : {});
      setResult(next);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy('');
    }
  }

  return <>
    <button type="button" data-library-subtitles="" aria-label={title} title={title} aria-haspopup="dialog"
      aria-expanded={open} onClick={() => { setOpen(true); setError(''); setResult(undefined) }}>
      <RiClosedCaptioningLine size={18} />
    </button>
    <ModalFrame isOpen={open} onOpenChange={setOpen} width="form" fitVisualViewport>
      <ModalHeader title={title} onClose={() => setOpen(false)} />
      <div data-modal-body="footer" data-modal-content="" className="flex min-w-0 flex-col gap-3 overflow-y-auto wrap-anywhere">
        <strong>{code} · SubtitleCat</strong>
        <p className="text-sm text-secondary">{t('catalog:librarySub.hint')}</p>
        <p role="status" className="text-sm">{error || (status.error && !result ? errorMessage(status.error) :
          t('catalog:librarySub.' + (busy || current?.status || 'idle')))}</p>
        {current?.choices?.map(choice => <div key={choice.token} className="flex items-center justify-between gap-3 rounded-lg border border-secondary p-3">
          <div className="min-w-0 text-sm"><strong>{t(choice.language === 'zh-Hans' ? 'catalog:librarySub.hans' : 'catalog:librarySub.hant')}</strong>
            <p className="break-words text-secondary">{choice.title}</p></div>
          <Button size="small" variant="secondary" data-sub-save="" disabled={!!busy}
            onClick={() => void submit(choice.token)}>{t('catalog:librarySub.save')}</Button>
        </div>)}
      </div>
      <footer data-modal-footer="">
        <Button size="small" data-sub-search="" disabled={!!busy} onClick={() => void submit()}>{t('catalog:subtitles.searchOnline')}</Button>
      </footer>
    </ModalFrame>
  </>;
}
