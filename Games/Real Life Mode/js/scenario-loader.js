/**
 * Dynamic scenario loader for MindQuest Real Life Mode.
 * Reads directly from `mindquest_real_life_scenarios_v2.json` with zero hardcoded scenarios.
 * Handles missing optional fields gracefully so new scenarios can be added safely.
 */

export const SCENARIO_DATA_URL = './mindquest_real_life_scenarios_v2.json';

function normalizeOption(raw, index) {
  const details = raw && typeof raw.detailed_explanation === 'object' && raw.detailed_explanation !== null
    ? raw.detailed_explanation
    : null;

  return {
    id: String(raw?.id ?? String.fromCharCode(65 + index)),
    text: String(raw?.text ?? 'Untitled option'),
    feedback: String(raw?.feedback ?? 'Take a moment to consider how this approach fits the situation.'),
    detailed_explanation: details
      ? {
          understanding_the_response: String(details.understanding_the_response ?? ''),
          possible_consequences: Array.isArray(details.possible_consequences)
            ? details.possible_consequences.map(String).filter(Boolean)
            : [],
          alternative_approach: String(details.alternative_approach ?? ''),
          key_takeaway: String(details.key_takeaway ?? '')
        }
      : null
  };
}

function normalizeAlternativePerspectives(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const list = Array.isArray(raw.perspectives)
    ? raw.perspectives
        .filter((p) => p && (p.change || p.prompt))
        .map((p, idx) => ({
          id: String(p.id ?? `p${idx + 1}`),
          change: String(p.change ?? ''),
          prompt: String(p.prompt ?? '')
        }))
    : [];

  if (list.length === 0) return null;

  return {
    title: String(raw.title ?? 'Explore another perspective'),
    description: String(
      raw.description ?? 'The same situation can look different when one detail changes.'
    ),
    perspectives: list
  };
}

function normalizeCustomResponse(raw) {
  if (!raw || raw.enabled === false) {
    return {
      enabled: false,
      label: "I'd approach this differently",
      input_prompt: 'Describe what you would do in this situation and why.',
      placeholder: 'I would...',
      disclaimer:
        'Your written response is not automatically scored or judged. These prompts help you examine your own reasoning.',
      reflection_questions: [],
      closing_message: ''
    };
  }

  return {
    enabled: true,
    label: String(raw.label ?? "I'd approach this differently"),
    input_prompt: String(raw.input_prompt ?? 'Describe what you would do in this situation and why.'),
    placeholder: String(raw.placeholder ?? 'I would...'),
    disclaimer: String(
      raw.disclaimer ??
        'Your written response is not automatically scored or judged. These prompts help you examine your own reasoning.'
    ),
    reflection_questions: Array.isArray(raw.reflection_questions)
      ? raw.reflection_questions.map(String).filter(Boolean)
      : [],
    closing_message: String(raw.closing_message ?? '')
  };
}

export function normalizeScenarioDataset(rawJson) {
  if (!rawJson || !Array.isArray(rawJson.scenarios)) {
    throw new Error('Scenario JSON must contain a top-level "scenarios" array.');
  }

  const seenIds = new Set();
  const scenarios = [];

  for (const item of rawJson.scenarios) {
    if (!item || !item.id || !item.title || !item.scenario) continue;
    const id = String(item.id);
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const options = Array.isArray(item.options)
      ? item.options.map((opt, idx) => normalizeOption(opt, idx))
      : [];

    scenarios.push({
      id,
      title: String(item.title),
      category: String(item.category ?? 'general'),
      skill_tags: Array.isArray(item.skill_tags) ? item.skill_tags.map(String).filter(Boolean) : [],
      scenario: String(item.scenario),
      question: String(item.question ?? 'How would you respond?'),
      options,
      reflection_prompt: item.reflection_prompt ? String(item.reflection_prompt) : '',
      source: item.source && typeof item.source === 'object' ? item.source : null,
      alternative_perspectives: normalizeAlternativePerspectives(item.alternative_perspectives),
      custom_response: normalizeCustomResponse(item.custom_response)
    });
  }

  if (scenarios.length === 0) {
    throw new Error('No valid scenarios were found in the JSON file.');
  }

  return {
    schemaVersion: String(rawJson.schema_version ?? 'unknown'),
    language: String(rawJson.language ?? 'en'),
    scenarios
  };
}

export async function loadScenarioDataset(url = SCENARIO_DATA_URL) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Unable to load scenarios (${response.status} ${response.statusText}).`);
  }
  const json = await response.json();
  return normalizeScenarioDataset(json);
}

export async function loadScenarioDatasetFromFile(file) {
  const text = await file.text();
  const json = JSON.parse(text);
  return normalizeScenarioDataset(json);
}

export function extractCategories(scenarios) {
  const map = new Map();
  for (const scenario of scenarios) {
    const key = scenario.category || 'general';
    map.set(key, (map.get(key) || 0) + 1);
  }
  return Array.from(map.entries()).map(([key, count]) => ({ key, count }));
}
