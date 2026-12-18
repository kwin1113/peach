import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../api';
import { t } from '../../i18n';
import type { AIEffort } from './use-ai-models';

export const CUSTOM_TASKS_URL = '/api/ai-library/custom-tasks';
export const CUSTOM_TASKS_KEY = ['ai-library-custom-tasks'];
export const customTaskCopy = (key: string) => t('settings:aiLibrary.customTasks.' + key);

/** 设置页读取的已保存任务，包含固定提示词与可选模型配置。 */
export interface FixedTask {
  id: string; name: string; provider: string | null;
  prompt: string; model: string | null; effort: AIEffort | null;
}

/** 仅在允许修改接入配置时读取固定任务。 */
export function useCustomTasks(enabled: boolean) {
  return useQuery({
    queryKey: CUSTOM_TASKS_KEY,
    queryFn: ({ signal }) => apiGet<{ tasks: FixedTask[] }>(CUSTOM_TASKS_URL + '?edit=1', signal),
    enabled,
  });
}
