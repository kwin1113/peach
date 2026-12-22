/** 单片字幕入库。打开面板只读本地状态，用户明确搜索后才发送番号。 */
import { RiClosedCaptioningLine } from '@remixicon/react';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { apiGet, apiSend, errorMessage } from '../../api';
import { t } from '../../i18n';
import { StatusLabel } from '../components/status-label';
import { cardClass } from '../components/card';
import { ModalFrame, ModalHeader } from '../components/modal-frame';

type Choice = { token: string; title: string; language: string; score: number; recommended: boolean; lines: number; coverage: number | null };
type Version = Omit<Choice, 'token' | 'title'> & { key: string; version: string };
type Result = { versions?: Version[]; status: string; choices?: Choice[]; enabled?: boolean; due?: number; attempted?: number; added?: number; limit?: number };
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
  async function submit(token?: string, all = false) {
    if (busy) return;
    setError('');
    setBusy(token ? 'saving' : 'searching');
    try {
      const next = await apiSend<Result>(root + '/' + id + (token ? '/save' : '/search'), token ? (all ? { token, keep_all: true } : { token }) : {});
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
    <ModalFrame surfaceClassName="peach-react" isOpen={open} onOpenChange={setOpen} width="form" fitVisualViewport>
      <ModalHeader title={title} onClose={() => setOpen(false)} />
      <div data-modal-body="footer" data-modal-content="" className="flex min-w-0 flex-col gap-3 overflow-y-auto wrap-anywhere">
        <strong className="text-title-3-medium text-text-primary">{code} · SubtitleCat</strong>
        <p className="text-body-2-regular text-text-secondary">{t('catalog:librarySub.hint', { limit: current?.limit ?? status.data?.limit ?? 6 })}</p>
        <p role="status" className="text-body-medium">{error || (status.error && !result ? errorMessage(status.error) :
          t('catalog:librarySub.' + (busy || current?.status || 'idle')))}</p>
        {current?.attempted !== undefined && <p className="text-body-2-regular text-text-secondary">
          {t('catalog:librarySub.counts', { attempted: current.attempted, valid: current.choices?.length ?? 0 })}
        </p>}
        {current?.added !== undefined && <p>{t('catalog:librarySub.added', { added: current.added })}</p>}
        {current?.versions?.map(track => <div key={track.key} className="flex flex-wrap items-center gap-2 border-t border-separator-border pt-3 text-body-2-regular">
          <strong>{track.version === '01' ? t('catalog:librarySub.primary') : 'SC' + track.version}</strong>
          <span>{t(track.language === 'zh-Hans' ? 'catalog:librarySub.hans' : 'catalog:librarySub.hant')}</span>
          <span>{t('catalog:librarySub.metrics', { score: track.score, lines: track.lines,
            span: track.coverage == null ? t('catalog:librarySub.unknown') : String(track.coverage) + '%' })}</span>
          {track.recommended && <StatusLabel tone="success">{t('catalog:librarySub.best')}</StatusLabel>}
        </div>)}
        {current?.choices?.map(choice => <div key={choice.token} className={cardClass({ radius: 'tile', padding: 'tile', className: 'flex items-center justify-between gap-3' })}>
          <div className="min-w-0 text-body-medium"><strong>{t(choice.language === 'zh-Hans' ? 'catalog:librarySub.hans' : 'catalog:librarySub.hant')}</strong>
            {choice.recommended && <StatusLabel tone="success" className="ml-2">{t('catalog:librarySub.best')}</StatusLabel>}
            <p className="wrap-anywhere text-body-2-regular text-text-secondary">{choice.title}</p>
            <p className="text-caption-1-regular tabular-nums text-text-secondary">{t('catalog:librarySub.metrics', {
              score: choice.score, lines: choice.lines,
              span: choice.coverage == null ? t('catalog:librarySub.unknown') : String(choice.coverage) + '%',
            })}</p></div>
          <Button size="small" variant="secondary" data-sub-save="" disabled={!!busy}
            onClick={() => void submit(choice.token)}>{t('catalog:librarySub.save')}</Button>
        </div>)}
      </div>
      <footer data-modal-footer="">
        {current?.choices && current.choices.length > 1 &&
          <Button size="small" variant="secondary" data-sub-save-all="" disabled={!!busy}
            onClick={() => void submit(current.choices![0]!.token, true)}>{t('catalog:librarySub.all')}</Button>}
        <Button size="small" data-sub-search="" disabled={!!busy} onClick={() => void submit()}>{t('catalog:subtitles.searchOnline')}</Button>
      </footer>
    </ModalFrame>
  </>;
}
