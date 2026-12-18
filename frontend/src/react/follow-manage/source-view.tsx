import { cx } from '@/utils/cx';
import { useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { errorHeadline } from './follow-manage';
import { t } from '../../i18n';

/** 同一人有多个来源时保留各站点自己的名字。 */
export function FeedPageAlias({ name }: { name: string }) {
  return <span className="text-body-2-regular wrap-anywhere text-text-secondary"
    title={t('follow:feedSources.aliasTitle', { alias: name })}>{name}</span>;
}

/** 作品刮削失败时先展示摘要，允许原地展开完整报错。 */
export function ErrorLine({ text, prefix = '' }: { text: string; prefix?: string }) {
  const line = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  const head = errorHeadline(text);
  useLayoutEffect(() => {
    const node = line.current;
    if (!node || open) return undefined;
    const measure = () => setCut(node.scrollWidth > node.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [head, open]);
  const more = cut || head !== String(text || '').trim();
  return (
    <span className="flex min-w-0 max-w-full flex-col items-start gap-0.5">
      <small ref={line} data-error-line=""
        className={cx('max-w-full text-caption-1-regular text-text-secondary', open ? 'whitespace-pre-line wrap-anywhere' : 'block truncate')}>
        {prefix}{open ? text : head}
      </small>
      {more ? (
        <Button variant="ghost" size="small" data-error-line-toggle="" data-error-details-toggle="" aria-expanded={open} className="-ml-2"
          onClick={() => setOpen(!open)}>
          {open ? t('follow:sourceView.hideDetails') : t('follow:sourceView.showDetails')}
        </Button>
      ) : null}
    </span>
  );
}
