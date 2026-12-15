import { describe, expect, it } from 'vitest';

import type { AgentDTO } from '@/types/agent-dto';
import {
  agentAutosavePatch,
  validateAgentForm,
  validateDefaultAgentForm,
  type AgentFormValues,
} from '../agentFormValidation';

const t = (key: string) => key;

const baseAgent: AgentDTO = {
  id: 1,
  name: 'Translate',
  description: 'Translates text',
  instructions: 'Translate to Chinese.',
  providerId: 2,
  modelId: 3,
  maxTokens: 2048,
  temperature: 0.7,
  topP: 0.95,
  reasoning: false,
  webSearch: false,
  isBuiltin: false,
};

const baseValues: AgentFormValues = {
  name: 'Translate',
  description: 'Translates text',
  instructions: 'Translate to Chinese.',
  providerId: 2,
  modelId: 3,
  maxTokens: 2048,
  temperature: 0.7,
  topP: 0.95,
  reasoning: false,
  webSearch: false,
};

describe('validateAgentForm', () => {
  it('returns no errors when required fields are filled', () => {
    expect(validateAgentForm(baseValues, t)).toEqual({});
  });

  it('requires a non-empty name', () => {
    expect(validateAgentForm({ ...baseValues, name: '   ' }, t)).toEqual({
      name: 'settings.agents.nameRequired',
    });
  });

  it('requires provider and model', () => {
    expect(validateAgentForm({ ...baseValues, providerId: null, modelId: null }, t)).toEqual({
      providerId: 'settings.agents.providerRequired',
      modelId: 'settings.agents.modelRequired',
    });
  });

  it('requires model to exist for the selected provider', () => {
    expect(validateAgentForm(baseValues, t, { modelIds: [99] })).toEqual({
      modelId: 'settings.agents.modelRequired',
    });
  });
});

describe('validateDefaultAgentForm', () => {
  it('requires provider and model only', () => {
    expect(validateDefaultAgentForm({ providerId: null, modelId: null }, t)).toEqual({
      providerId: 'settings.agents.providerRequired',
      modelId: 'settings.agents.modelRequired',
    });
  });
});

describe('agentAutosavePatch', () => {
  it('returns null when values match the saved agent', () => {
    expect(agentAutosavePatch(baseValues, baseAgent, {})).toBeNull();
  });

  it('returns only the changed fields', () => {
    expect(
      agentAutosavePatch({ ...baseValues, name: ' Renamed ', maxTokens: 4096 }, baseAgent, {})
    ).toEqual({ name: 'Renamed', maxTokens: 4096 });
  });

  it('skips an invalid name but keeps other changes', () => {
    expect(
      agentAutosavePatch({ ...baseValues, name: '', topP: 0.5 }, baseAgent, {
        name: 'settings.agents.nameRequired',
      })
    ).toEqual({ topP: 0.5 });
  });

  it('saves provider and model together', () => {
    expect(
      agentAutosavePatch({ ...baseValues, providerId: 9, modelId: 10 }, baseAgent, {})
    ).toEqual({ providerId: 9, modelId: 10 });
  });

  it('skips provider when the model is invalid', () => {
    expect(
      agentAutosavePatch({ ...baseValues, providerId: 9, modelId: null }, baseAgent, {
        modelId: 'settings.agents.modelRequired',
      })
    ).toBeNull();
  });
});
