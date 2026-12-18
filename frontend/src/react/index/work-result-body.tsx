import { RiImageLine } from '@remixicon/react';
import { coverUrl, detailPosterUrl, type FaceRef } from '@peach/card-art';
import { entityDisplayName } from '../../core/entity-names';
import { t } from '../../i18n';
import { ColumnFilterAvatar } from '../components/column-filter-avatar';

type Person = FaceRef & { name: string; source_avatar?: boolean; source_actor_id?: string };

/** 馆藏候选条目，兼容完整演员实体和旧版姓名列表。 */
export interface SearchWork {
  id?: number; code?: string; display_code?: string; display_title?: string; title?: string;
  catalog_title?: string; original_title?: string; name?: string; studio?: string; release_date?: string;
  file_path?: string;
  tags?: string[]; performer_entities?: Person[]; performer_refs?: Person[];
  performers?: string[] | string; performer_total?: number;
  has_cover?: boolean; has_local_poster?: boolean; has_thumb?: boolean; cover_key?: string;
  cover_version?: string; cover_url?: string; has_remote_cover?: boolean;
  is_jav?: boolean; edition_group?: { key: string }; part_group?: { key: string };
}

/** 优先使用带头像的演员实体，旧条目只存姓名时按分隔符拆分。 */
function peopleOf(work: SearchWork): Person[] {
  const known = work.performer_entities?.length ? work.performer_entities : work.performer_refs;
  if (known?.length) return known;
  const names = Array.isArray(work.performers) ? work.performers : (work.performers || '').split(/[,，、;/]/);
  return [...new Set(names.map(name => name.trim()).filter(Boolean))].map(name => ({ name }));
}

/** 按馆藏标题的显示优先级回退到番号。 */
export const workTitle = (item: SearchWork) =>
  item.display_title || item.title || item.catalog_title || item.original_title || item.name || item.display_code || item.code || '';

/** 馆藏选择框的作品预览只展示本地封面和路径。 */
export function WorkResultBody({ item }: { item: SearchWork }) {
  const code = item.display_code || item.code;
  const title = workTitle(item);
  const image = item.has_cover ? coverUrl(item, 2)
    : item.id && (item.has_local_poster || item.has_thumb) ? detailPosterUrl({ ...item, id: item.id }, undefined) : '';
  const file = item.file_path || (item.name !== title ? item.name : '');
  const people = peopleOf(item);
  const shown = people.slice(0, 3);
  const extra = Math.max(people.length, item.performer_total || 0) - shown.length;
  return <span data-work-result-body="" className="flex w-full min-w-0 items-start text-left gap-2.5 sm:gap-3">
      <span className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-lg bg-background-tertiary-default text-foreground-icon-tertiary aspect-4/3 w-14 sm:w-20">
        <RiImageLine aria-hidden="true" className="size-5" />
        {image ? <img src={image} loading="eager" decoding="async" alt={t('catalog:workFilters.cover', { title })}
          className="absolute inset-0 size-full object-cover"
          onError={event => { event.currentTarget.hidden = true; }} /> : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-caption-1-medium text-text-secondary">
          {code ? <span>{code}</span> : null}
          {item.release_date ? <time dateTime={item.release_date}>{item.release_date}</time> : null}
          {item.studio ? <span className="max-w-full truncate">{item.studio}</span> : null}
        </span>
        <span className="flex min-w-0 items-start gap-2 text-body-medium text-text-primary">
          <span className="min-w-0 flex-1 whitespace-normal wrap-anywhere" title={title}>{title}</span>
        </span>
        {file ? <span data-work-file-path="" dir="ltr" className="text-caption-1-regular text-text-secondary whitespace-normal wrap-anywhere">{file}</span> : null}
        {shown.length ? <span data-work-suggestion-cast="" className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          {shown.map(person => <span key={person.id || person.name} className="flex min-w-0 items-center gap-1.5 text-caption-1-medium text-text-secondary">
            <ColumnFilterAvatar person={{ ...person, source_avatar: false, avatar_code: item.code }} />
            <span className="min-w-0 truncate">{entityDisplayName('performer', person.name, person.id)}</span>
          </span>)}
          {extra > 0 ? <span className="text-caption-1-regular text-text-secondary">+{extra}</span> : null}
        </span> : null}
        {item.tags?.length ? <span className="flex min-w-0 flex-wrap gap-1" data-work-suggestion-tags="">
          {item.tags.slice(0, 5).map(tag => <span key={tag}
            className="max-w-full rounded-md px-1.5 py-0.5 text-caption-1-regular whitespace-normal wrap-anywhere bg-background-tertiary-default text-text-secondary">{tag}</span>)}
        </span> : null}
      </span>
    </span>;
}
