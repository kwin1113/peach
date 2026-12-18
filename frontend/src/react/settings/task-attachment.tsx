import { fileDropHandlers } from '../../core/file-drop';
import { useEffect, useRef, useState, type ClipboardEventHandler } from 'react';
import { RiFileTextLine, RiVideoLine } from '@remixicon/react';
import { AttachmentThumb } from '../components/attachment-thumb';
import { encodeFile, IMAGE_BYTES } from '../feedback/capture';
import { ErrorText } from './section';
import { customTaskCopy } from './ai-custom-tasks';

const copy = (key: string) => customTaskCopy('attachment.' + key);
const imageTypes = ['image/png', 'image/jpeg', 'image/webp'];
const textExtensions = ['.log', '.txt', '.json', '.jsonl', '.md', '.csv'];
const videoTypes: Record<string, string> = {
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/mov', '.webm': 'video/webm',
  '.mpeg': 'video/mpeg', '.mpg': 'video/mpeg',
};
const accept = [...imageTypes, ...textExtensions, ...Object.keys(videoTypes)].join(',');
const logBytes = 64 * 1024;
const videoBytes = 50 * 1024 * 1024;

type TaskAttachment =
  | { kind: 'image'; name: string; preview: string; data: string }
  | { kind: 'video'; name: string; mime_type: string; data: string }
  | { kind: 'text'; name: string; text: string };

/** 复用固定任务的附件请求格式，每次只发送一种附件。 */
export function attachmentPayload(file: TaskAttachment | null) {
  if (!file) return {};
  if (file.kind === 'text') return { attachment_text: file.text };
  if (file.kind === 'video') return { video: { mime_type: file.mime_type, data: file.data } };
  return { image: file.data };
}

/** 仅自定义 OpenAI 兼容接入支持视频。 */
export function acceptsVideoInput(connection?: { id: string; base_url?: string; protocol?: string }) {
  return Boolean(connection?.base_url && (connection.protocol ?? connection.id) === 'openai');
}

/** 在浏览器中校验大小和编码，超限时不发出请求。 */
async function readAttachment(file: File, onProgress: (value: number) => void): Promise<TaskAttachment> {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (imageTypes.includes(file.type)) {
    if (!file.size || file.size > IMAGE_BYTES) throw new Error('imageLimit');
    const data = await encodeFile(file, onProgress);
    return { kind: 'image', name: file.name, data, preview: `data:${file.type};base64,${data}` };
  }
  if (textExtensions.includes(extension)) {
    if (file.size > logBytes) throw new Error('textLimit');
    const bytes = await file.arrayBuffer();
    onProgress(1);
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    if (!text.trim() || text.includes('\0')) throw new Error('textUnreadable');
    return { kind: 'text', name: file.name, text };
  }
  const videoType = videoTypes[extension];
  if (videoType) {
    if (!file.size || file.size > videoBytes) throw new Error('videoLimit');
    const data = await encodeFile(file, onProgress);
    return { kind: 'video', name: file.name, mime_type: videoType, data };
  }
  throw new Error('unsupported');
}

/** 为单次任务准备附件，替换、清空或离开页面时忽略未完成的读取。 */
export function useTaskAttachment(disabled: boolean) {
  const [file, setFile] = useState<TaskAttachment | null>(null);
  const [readingFile, setReadingFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (disabled) {
      setDragging(false);
    }
  }, [disabled]);
  const clear = () => {
    active.current?.abort();
    active.current = null;
    setFile(null);
    setError('');
    setReadingFile(null);
    setProgress(null);
  };
  const attach = async (selected: File) => {
    active.current?.abort();
    setError('');
    setProgress(null);
    const controller = new AbortController();
    active.current = controller;
    setFile(null);
    setReadingFile(selected);
    try {
      const prepared = await readAttachment(selected, value => {
        if (!controller.signal.aborted) setProgress(value);
      });
      if (!controller.signal.aborted) {
        setFile(prepared);
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const reason = cause instanceof Error ? cause.message : '';
        setError(copy(['imageLimit', 'videoLimit', 'textLimit', 'unsupported', 'textUnreadable'].includes(reason)
          ? reason : 'unreadable'));
      }
    } finally {
      if (!controller.signal.aborted) setReadingFile(null);
    }
  };
  const onPaste: ClipboardEventHandler<HTMLFormElement> = event => {
    const data = event.clipboardData;
    const files = data.files.length ? Array.from(data.files) : Array.from(data.items)
      .map(item => item.kind === 'file' ? item.getAsFile() : null)
      .filter(file => file !== null);
    if (disabled || !files.length) return;
    event.preventDefault();
    if (files.length > 1) setError(copy('oneFile'));
    else void attach(files[0]);
  };
  const dropTarget = fileDropHandlers(disabled, setDragging, files => {
    if (files.length === 1) void attach(files[0]);
    else setError(copy('oneFile'));
  });
  const fileInput = <input ref={input} type="file" accept={accept} hidden aria-label={copy('add')}
    onChange={event => {
      const [selected] = event.currentTarget.files ?? [];
      event.currentTarget.value = '';
      if (selected && !disabled) void attach(selected);
    }} />;
  const readyFile = readingFile ? null : file;
  const name = readingFile?.name ?? readyFile?.name;
  const percent = progress === null ? undefined : Math.round(progress * 100);
  const video = readyFile?.kind === 'video' || (readingFile
    && Object.hasOwn(videoTypes, readingFile.name.slice(readingFile.name.lastIndexOf('.')).toLowerCase()));
  const FileIcon = video ? RiVideoLine : RiFileTextLine;
  const preview = name ? <div className="flex min-w-0 items-center gap-2.5">
    <AttachmentThumb title={name} removeLabel={copy('remove')} onRemove={clear} removeDisabled={disabled}>
      {readyFile?.kind === 'image'
        ? <img src={readyFile.preview} alt={copy('imagePreview')} className="absolute inset-0 size-full object-cover" />
        : <FileIcon size={18} className="text-foreground-icon-secondary" aria-hidden />}
    </AttachmentThumb>
    <span className="min-w-0 truncate text-caption-1-regular text-text-secondary">{name}</span>
    {readingFile ? <span role="progressbar" aria-label={copy('reading')} aria-valuenow={percent}
      className="text-caption-1-regular text-text-secondary">{percent == null ? copy('reading') : percent + '%'}</span> : null}
  </div> : null;
  return {
    file: readyFile, reading: Boolean(readingFile), clear, fileInput, choose: () => input.current?.click(),
    onPaste, dropTarget, dragging: dragging && !disabled, preview, status: error ? <ErrorText className="basis-full">{error}</ErrorText> : null,
  };
}
