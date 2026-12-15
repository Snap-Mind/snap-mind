import type { AgentDTO, UpdateAgentPatch } from '@/types/agent-dto';

export type AgentFormField = 'name' | 'providerId' | 'modelId';

export type AgentFormErrors = Partial<Record<AgentFormField, string>>;

export interface AgentFormValues {
  name: string;
  description: string;
  instructions: string;
  providerId: number | null;
  modelId: number | null;
  maxTokens: number;
  temperature: number;
  topP: number;
  reasoning: boolean;
  webSearch: boolean;
}

type Translate = (key: string) => string;

export interface ValidateAgentFormOptions {
  modelIds?: number[];
}

function isValidModelId(modelId: number | null, modelIds?: number[]): boolean {
  if (modelId == null || Number.isNaN(modelId)) return false;
  if (modelIds == null) return true;
  return modelIds.includes(modelId);
}

export function validateAgentForm(
  values: AgentFormValues,
  t: Translate,
  options?: ValidateAgentFormOptions
): AgentFormErrors {
  const errors: AgentFormErrors = {};
  if (!values.name.trim()) {
    errors.name = t('settings.agents.nameRequired');
  }
  if (values.providerId == null || Number.isNaN(values.providerId)) {
    errors.providerId = t('settings.agents.providerRequired');
  }
  if (!isValidModelId(values.modelId, options?.modelIds)) {
    errors.modelId = t('settings.agents.modelRequired');
  }
  return errors;
}

export function validateDefaultAgentForm(
  values: Pick<AgentFormValues, 'providerId' | 'modelId'>,
  t: Translate,
  options?: ValidateAgentFormOptions
): AgentFormErrors {
  const errors: AgentFormErrors = {};
  if (values.providerId == null || Number.isNaN(values.providerId)) {
    errors.providerId = t('settings.agents.providerRequired');
  }
  if (!isValidModelId(values.modelId, options?.modelIds)) {
    errors.modelId = t('settings.agents.modelRequired');
  }
  return errors;
}

/**
 * Returns the changed fields that pass validation, or null when nothing can be saved.
 * Provider and model are saved together so the agent never points at a model of another provider.
 */
export function agentAutosavePatch(
  values: AgentFormValues,
  agent: AgentDTO,
  errors: AgentFormErrors
): UpdateAgentPatch | null {
  const patch: UpdateAgentPatch = {};
  const name = values.name.trim();
  const description = values.description.trim() || null;

  if (!errors.name && name !== agent.name) patch.name = name;
  if (description !== (agent.description ?? null)) patch.description = description;
  if (values.instructions !== agent.instructions) patch.instructions = values.instructions;
  if (
    !errors.providerId &&
    !errors.modelId &&
    (values.providerId !== agent.providerId || values.modelId !== agent.modelId)
  ) {
    patch.providerId = values.providerId;
    patch.modelId = values.modelId;
  }
  if (values.maxTokens !== (agent.maxTokens ?? 2048)) patch.maxTokens = values.maxTokens;
  if (values.temperature !== (agent.temperature ?? 0.7)) patch.temperature = values.temperature;
  if (values.topP !== (agent.topP ?? 0.95)) patch.topP = values.topP;
  if (values.reasoning !== (agent.reasoning ?? false)) patch.reasoning = values.reasoning;
  if (values.webSearch !== (agent.webSearch ?? false)) patch.webSearch = values.webSearch;

  return Object.keys(patch).length > 0 ? patch : null;
}
