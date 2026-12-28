/**
 * Reusable, data-driven UI components for MindQuest Real Life Mode.
 * All content is rendered dynamically from the loaded JSON scenario objects.
 * Design rule: No correct/wrong labels, no green/red judgement indicators, no scores.
 */

import { escapeHtml, formatDateShort, formatLabel, getCategoryMeta, safeUrl } from './utils.js';
import { renderStoryPlayerHtml, renderReactionSceneHtml, renderPerspectiveSceneHtml } from './story-scenes.js';

function renderSourceNote(source) {
  if (!source || (!source.name && !source.basis)) return '';
  const url = safeUrl(source.url);
  const nameHtml = source.name
    ? url
      ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.name)}</a>`
      : `<span>${escapeHtml(source.name)}</span>`
    : '';
  const basisHtml = source.basis ? ` &mdash; ${escapeHtml(source.basis)}` : '';
  return `<div class="mq-source-note">Source basis: ${nameHtml}${basisHtml}</div>`;
}

function renderStepper(currentPhase) {
  const steps = [
    { id: 'explore', label: '1. Scenario' },
    { id: 'reflect', label: '2. Explore & Reflect' },
    { id: 'complete', label: '3. Summary' }
  ];
  return `
    <div class="mq-steps" aria-label="Scenario progress">
      ${steps
        .map(
          (step) =>
            `<span class="mq-step-dot ${step.id === currentPhase ? 'is-current' : ''}">${escapeHtml(step.label)}</span>`
        )
        .join('')}
    </div>
  `;
}

function renderSkillTags(tags) {
  if (!Array.isArray(tags) || tags.length === 0) return '';
  return tags.map((tag) => `<span class="mq-tag">${escapeHtml(formatLabel(tag))}</span>`).join('');
}

/* -------------------------------------------------------------------------- */
/*  1. Landing View                                                           */
/* -------------------------------------------------------------------------- */

export function renderLandingView({ scenarios, categories, selectedCategory, completedIds }) {
  const totalCount = scenarios.length;
  const completedCount = completedIds.size;
  const selectedMeta = selectedCategory ? getCategoryMeta(selectedCategory) : null;
  const selectedCount = selectedCategory
    ? scenarios.filter((s) => s.category === selectedCategory).length
    : totalCount;

  const categoryCardsHtml = categories
    .map(({ key, count }) => {
      const meta = getCategoryMeta(key);
      const isSelected = selectedCategory === key;
      const doneInCat = scenarios.filter((s) => s.category === key && completedIds.has(s.id)).length;
      return `
        <button
          type="button"
          class="mq-category-card ${isSelected ? 'is-selected' : ''}"
          data-action="select-category"
          data-category="${escapeHtml(key)}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <div>
            <div class="mq-category-name">${escapeHtml(meta.label)}</div>
            <p class="mq-category-desc">${escapeHtml(meta.description)}</p>
          </div>
          <div class="mq-category-count">
            ${count} ${count === 1 ? 'scenario' : 'scenarios'}${doneInCat > 0 ? ` &middot; ${doneInCat} explored` : ''}
          </div>
        </button>
      `;
    })
    .join('');

  return `
    <div class="mq-view">
      <section class="mq-card mq-hero">
        <div>
          <div class="mq-eyebrow">Interactive Simulation</div>
          <h1 class="mq-title">Real Life Mode</h1>
          <p class="mq-lead">
            Explore everyday situations, compare possible responses, and reflect on how your choices
            and perspectives shape outcomes. There are no right or wrong answers here.
          </p>
        </div>

        <div class="mq-stat-strip">
          <div class="mq-stat-pill">
            <strong>${totalCount}</strong>
            <span>Available ${totalCount === 1 ? 'scenario' : 'scenarios'}</span>
          </div>
          <div class="mq-stat-pill">
            <strong>${categories.length}</strong>
            <span>${categories.length === 1 ? 'Category' : 'Categories'}</span>
          </div>
          ${
            completedCount > 0
              ? `<div class="mq-stat-pill"><strong>${completedCount}</strong><span>Explored so far</span></div>`
              : ''
          }
        </div>

        <div class="mq-actions" style="margin-top: 8px;">
          <button type="button" class="mq-btn mq-btn-primary" data-action="start-experience">
            ${selectedMeta ? `Start ${escapeHtml(selectedMeta.label)} (${selectedCount})` : 'Start Experience'}
          </button>
          <button type="button" class="mq-btn mq-btn-secondary" data-action="start-random">
            Random Scenario
          </button>
          ${
            selectedCategory
              ? `<button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-action="clear-category">All categories</button>`
              : ''
          }
        </div>
      </section>

      <div class="mq-section-header">
        <h2 class="mq-subheading" style="margin: 0;">Choose a Category</h2>
        <span class="mq-small mq-muted">Select a focus area or jump straight into a random scenario</span>
      </div>

      <section class="mq-category-grid" aria-label="Scenario categories">
        ${categoryCardsHtml}
      </section>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/*  2. Scenario Presentation & Option Selection                               */
/* -------------------------------------------------------------------------- */

export function renderOptionSelection(scenario, selectedOptionId = null) {
  const optionsHtml = scenario.options
    .map((option) => {
      const isSelected = selectedOptionId === option.id;
      return `
        <button
          type="button"
          class="mq-option ${isSelected ? 'is-selected' : ''}"
          data-action="select-option"
          data-option-id="${escapeHtml(option.id)}"
        >
          <span class="mq-option-key" aria-hidden="true">${escapeHtml(option.id)}</span>
          <span class="mq-option-text">${escapeHtml(option.text)}</span>
        </button>
      `;
    })
    .join('');

  const customButtonHtml = scenario.custom_response?.enabled
    ? `
      <button
        type="button"
        class="mq-option mq-option-custom"
        data-action="choose-custom"
      >
        <span class="mq-option-key" aria-hidden="true">+</span>
        <span class="mq-option-text">${escapeHtml(scenario.custom_response.label)}</span>
      </button>
    `
    : '';

  return `
    <div class="mq-options-list" role="group" aria-label="Response options">
      ${optionsHtml}
      ${customButtonHtml}
    </div>
  `;
}

export function renderScenarioPresentation(scenario, session) {
  const categoryMeta = getCategoryMeta(scenario.category);
  return `
    <div class="mq-view">
      <div class="mq-stepper">
        <button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-action="go-home">
          &larr; Back
        </button>
        ${renderStepper('explore')}
      </div>

      <section class="mq-card">
        <div class="mq-meta-row">
          <span class="mq-badge">${escapeHtml(categoryMeta.label)}</span>
          ${renderSkillTags(scenario.skill_tags)}
        </div>

        <h1 class="mq-heading">${escapeHtml(scenario.title)}</h1>

        ${renderStoryPlayerHtml(scenario, 0)}

        <details class="rls-readmore">
          <summary>Read short text summary</summary>
          <div class="mq-scenario-box" style="margin-top:8px;">
            ${escapeHtml(scenario.scenario)}
          </div>
        </details>

        <p class="mq-question">${escapeHtml(scenario.question)}</p>

        ${renderOptionSelection(scenario, session.selected_option_id)}
      </section>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/*  3. Quick Feedback (Predefined Response)                                   */
/* -------------------------------------------------------------------------- */

export function renderQuickFeedback(scenario, option, session) {
  const categoryMeta = getCategoryMeta(scenario.category);
  const hasDetails = Boolean(option.detailed_explanation);
  const hasPerspectives = Boolean(scenario.alternative_perspectives?.perspectives?.length);

  return `
    <div class="mq-view">
      <div class="mq-stepper">
        <button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-action="back-to-scenario">
          &larr; Change response
        </button>
        ${renderStepper('reflect')}
      </div>

      <section class="mq-card">
        <div class="mq-meta-row">
          <span class="mq-badge">${escapeHtml(categoryMeta.label)}</span>
          <span class="mq-badge mq-badge-teal">Option ${escapeHtml(option.id)}</span>
        </div>

        <h1 class="mq-heading">${escapeHtml(scenario.title)}</h1>

        ${renderReactionSceneHtml(scenario, option)}

        <div class="mq-selected-summary">
          <div class="mq-eyebrow" style="margin-bottom: 4px;">Your response</div>
          <p class="mq-body" style="color: var(--mq-text);">${escapeHtml(option.text)}</p>
        </div>

        <div class="mq-feedback-panel">
          <div class="mq-eyebrow">Quick Feedback</div>
          <p class="mq-body" style="color: var(--mq-text); font-size: 1.02rem;">
            ${escapeHtml(option.feedback)}
          </p>
          <p class="mq-disclaimer">
            Feedback is contextual and meant for reflection rather than marking a choice right or wrong.
          </p>
        </div>

        <div class="mq-actions" style="margin-top: 8px;">
          ${
            hasDetails
              ? `<button type="button" class="mq-btn mq-btn-primary" data-action="open-explanation">
                  See detailed explanation
                </button>`
              : ''
          }
          ${
            hasPerspectives
              ? `<button type="button" class="mq-btn mq-btn-secondary" data-action="open-perspectives">
                  Explore another perspective
                </button>`
              : ''
          }
        </div>

        ${
          scenario.reflection_prompt
            ? `
              <div class="mq-reflection-box">
                <div class="mq-eyebrow">Reflection Prompt</div>
                <p class="mq-body" style="color: var(--mq-text);">${escapeHtml(scenario.reflection_prompt)}</p>
                <label class="mq-sr-only" for="reflection-note-input">Optional personal reflection note</label>
                <textarea
                  id="reflection-note-input"
                  class="mq-textarea mq-textarea-sm"
                  placeholder="Optional: jot down a quick thought for yourself…"
                  data-field="reflection-note"
                >${escapeHtml(session.reflection_note || '')}</textarea>
                <label class="mq-checkbox-row">
                  <input
                    type="checkbox"
                    data-action="toggle-reflection"
                    ${session.reflection_completed ? 'checked' : ''}
                  />
                  <span>I've reflected on this prompt</span>
                </label>
              </div>
            `
            : ''
        }

        <div class="mq-actions" style="justify-content: space-between;">
          <button type="button" class="mq-btn mq-btn-ghost" data-action="back-to-scenario">
            Back to options
          </button>
          <button type="button" class="mq-btn mq-btn-secondary" data-action="finish-scenario">
            Complete scenario &rarr;
          </button>
        </div>

        ${renderSourceNote(scenario.source)}
      </section>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/*  4. Detailed Explanation                                                   */
/* -------------------------------------------------------------------------- */

export function renderDetailedExplanation(scenario, option, session) {
  const details = option.detailed_explanation;
  const hasPerspectives = Boolean(scenario.alternative_perspectives?.perspectives?.length);

  if (!details) {
    return renderQuickFeedback(scenario, option, session);
  }

  const consequencesHtml =
    details.possible_consequences.length > 0
      ? `<ul class="mq-explanation-list">${details.possible_consequences
          .map((item) => `<li>${escapeHtml(item)}</li>`)
          .join('')}</ul>`
      : `<p class="mq-body mq-muted">No specific consequences listed.</p>`;

  return `
    <div class="mq-view">
      <div class="mq-stepper">
        <button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-action="back-to-feedback">
          &larr; Back to feedback
        </button>
        ${renderStepper('reflect')}
      </div>

      <section class="mq-card">
        <div class="mq-meta-row">
          <span class="mq-badge mq-badge-teal">Option ${escapeHtml(option.id)}</span>
          <span class="mq-badge">Detailed Explanation</span>
        </div>

        <h1 class="mq-heading">${escapeHtml(scenario.title)}</h1>
        <p class="mq-body">${escapeHtml(option.text)}</p>

        <div class="mq-explanation-grid">
          ${
            details.understanding_the_response
              ? `
                <article class="mq-explanation-block">
                  <h2 class="mq-explanation-label">1. Understanding your response</h2>
                  <p class="mq-body" style="color: var(--mq-text);">${escapeHtml(details.understanding_the_response)}</p>
                </article>
              `
              : ''
          }

          <article class="mq-explanation-block">
            <h2 class="mq-explanation-label">2. Possible consequences</h2>
            ${consequencesHtml}
          </article>

          ${
            details.alternative_approach
              ? `
                <article class="mq-explanation-block">
                  <h2 class="mq-explanation-label">3. Alternative approach</h2>
                  <p class="mq-body" style="color: var(--mq-text);">${escapeHtml(details.alternative_approach)}</p>
                </article>
              `
              : ''
          }

          ${
            details.key_takeaway
              ? `
                <article class="mq-explanation-block is-takeaway">
                  <h2 class="mq-explanation-label">4. Key takeaway</h2>
                  <p class="mq-body" style="color: var(--mq-text); font-weight: 500;">${escapeHtml(details.key_takeaway)}</p>
                </article>
              `
              : ''
          }
        </div>

        <div class="mq-actions" style="justify-content: space-between;">
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <button type="button" class="mq-btn mq-btn-ghost" data-action="back-to-feedback">
              &larr; Return to feedback
            </button>
            ${
              hasPerspectives
                ? `<button type="button" class="mq-btn mq-btn-secondary" data-action="open-perspectives">
                    Explore another perspective
                  </button>`
                : ''
            }
          </div>
          <button type="button" class="mq-btn mq-btn-primary" data-action="finish-scenario">
            Complete scenario &rarr;
          </button>
        </div>

        ${renderSourceNote(scenario.source)}
      </section>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/*  5. Custom Response & Guided Reflection                                    */
/* -------------------------------------------------------------------------- */

export function renderCustomResponse(scenario, session, draftText = '') {
  const custom = scenario.custom_response;
  const categoryMeta = getCategoryMeta(scenario.category);
  const currentText = draftText || session.custom_response || '';

  return `
    <div class="mq-view">
      <div class="mq-stepper">
        <button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-action="back-to-scenario">
          &larr; Back to options
        </button>
        ${renderStepper('reflect')}
      </div>

      <section class="mq-card">
        <div class="mq-meta-row">
          <span class="mq-badge">${escapeHtml(categoryMeta.label)}</span>
          <span class="mq-badge mq-badge-lavender">Your Own Approach</span>
        </div>

        <h1 class="mq-heading">${escapeHtml(scenario.title)}</h1>
        <p class="mq-body" style="margin-bottom: 18px;">${escapeHtml(scenario.scenario)}</p>

        <form id="custom-response-form">
          <label for="custom-response-input" class="mq-question" style="display: block;">
            ${escapeHtml(custom.input_prompt)}
          </label>
          <textarea
            id="custom-response-input"
            class="mq-textarea"
            placeholder="${escapeHtml(custom.placeholder)}"
            required
          >${escapeHtml(currentText)}</textarea>
          <p class="mq-disclaimer">${escapeHtml(custom.disclaimer)}</p>

          <div class="mq-actions" style="justify-content: space-between;">
            <button type="button" class="mq-btn mq-btn-ghost" data-action="back-to-scenario">
              Cancel
            </button>
            <button type="submit" class="mq-btn mq-btn-primary">
              Submit Response
            </button>
          </div>
        </form>
      </section>
    </div>
  `;
}

export function renderGuidedReflection(scenario, session) {
  const custom = scenario.custom_response;
  const hasPerspectives = Boolean(scenario.alternative_perspectives?.perspectives?.length);

  const questionsHtml =
    custom.reflection_questions.length > 0
      ? `
        <ol class="mq-questions-list">
          ${custom.reflection_questions
            .map(
              (question, index) => `
                <li class="mq-question-item">
                  <span class="mq-question-num" aria-hidden="true">${index + 1}</span>
                  <span>${escapeHtml(question)}</span>
                </li>
              `
            )
            .join('')}
        </ol>
      `
      : '';

  return `
    <div class="mq-view">
      <div class="mq-stepper">
        <button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-action="edit-custom">
          &larr; Edit response
        </button>
        ${renderStepper('reflect')}
      </div>

      <section class="mq-card">
        <div class="mq-meta-row">
          <span class="mq-badge mq-badge-lavender">Guided Reflection</span>
        </div>

        <h1 class="mq-heading">${escapeHtml(scenario.title)}</h1>

        ${renderReactionSceneHtml(scenario, { id: 'custom', text: session.custom_response || '', feedback: '' })}

        <div class="mq-selected-summary">
          <div class="mq-eyebrow" style="margin-bottom: 4px;">Your written response</div>
          <p class="mq-body" style="color: var(--mq-text); white-space: pre-wrap;">${escapeHtml(session.custom_response || '')}</p>
        </div>

        <div class="mq-reflection-box">
          <div class="mq-eyebrow">Examine Your Thinking</div>
          <p class="mq-disclaimer" style="margin-top: 0;">${escapeHtml(custom.disclaimer)}</p>
          ${questionsHtml}
          ${
            custom.closing_message
              ? `<p class="mq-body mq-small" style="margin-top: 14px; color: var(--mq-text-secondary);">${escapeHtml(custom.closing_message)}</p>`
              : ''
          }
          <label class="mq-checkbox-row" style="margin-top: 16px;">
            <input
              type="checkbox"
              data-action="toggle-reflection"
              ${session.reflection_completed ? 'checked' : ''}
            />
            <span>I've worked through these reflection questions</span>
          </label>
        </div>

        <div class="mq-actions" style="justify-content: space-between;">
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            ${
              hasPerspectives
                ? `<button type="button" class="mq-btn mq-btn-secondary" data-action="open-perspectives">
                    Explore another perspective
                  </button>`
                : ''
            }
            <button type="button" class="mq-btn mq-btn-ghost" data-action="edit-custom">
              Edit response
            </button>
          </div>
          <button type="button" class="mq-btn mq-btn-primary" data-action="finish-scenario">
            Complete scenario &rarr;
          </button>
        </div>

        ${renderSourceNote(scenario.source)}
      </section>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/*  6. Alternative Perspectives                                               */
/* -------------------------------------------------------------------------- */

export function renderAlternativePerspectives(scenario, openIds, returnLabel = 'Back') {
  const block = scenario.alternative_perspectives;
  if (!block || block.perspectives.length === 0) return '';

  const cardsHtml = block.perspectives
    .map((perspective) => {
      const isOpen = openIds.has(perspective.id);
      return `
        <article class="mq-perspective-card ${isOpen ? 'is-open' : ''}">
          <button
            type="button"
            class="mq-perspective-toggle"
            data-action="toggle-perspective"
            data-perspective-id="${escapeHtml(perspective.id)}"
            aria-expanded="${isOpen ? 'true' : 'false'}"
          >
            <span>${escapeHtml(perspective.change)}</span>
            <span class="mq-perspective-chevron" aria-hidden="true">&#9662;</span>
          </button>
          ${
            isOpen
              ? `
                <div class="mq-perspective-body">
                  <div class="mq-eyebrow" style="margin-bottom: 6px;">Consider this</div>
                  <p class="mq-body" style="color: var(--mq-text);">${escapeHtml(perspective.prompt)}</p>
                </div>
              `
              : ''
          }
        </article>
      `;
    })
    .join('');

  return `
    <div class="mq-view">
      <div class="mq-stepper">
        <button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-action="return-from-perspectives">
          &larr; ${escapeHtml(returnLabel)}
        </button>
        ${renderStepper('reflect')}
      </div>

      <section class="mq-card">
        <div class="mq-meta-row">
          <span class="mq-badge mq-badge-teal">Alternative Perspectives</span>
        </div>

        <h1 class="mq-heading">${escapeHtml(block.title)}</h1>
        <p class="mq-body">${escapeHtml(block.description)}</p>

        ${renderPerspectiveSceneHtml(scenario)}

        <p class="mq-disclaimer">
          Exploring these variations does not change or judge your original choice.
        </p>

        <div class="mq-perspectives-list">
          ${cardsHtml}
        </div>

        <div class="mq-actions" style="justify-content: space-between;">
          <button type="button" class="mq-btn mq-btn-ghost" data-action="return-from-perspectives">
            &larr; ${escapeHtml(returnLabel)}
          </button>
          <button type="button" class="mq-btn mq-btn-primary" data-action="finish-scenario">
            Complete scenario &rarr;
          </button>
        </div>
      </section>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/*  7. Completion Screen                                                      */
/* -------------------------------------------------------------------------- */

export function renderCompletionScreen(scenario, session, hasMoreScenarios) {
  const categoryMeta = getCategoryMeta(scenario.category);
  const exploredCount = Array.isArray(session.alternative_perspectives_explored)
    ? session.alternative_perspectives_explored.length
    : 0;
  const totalPerspectives = scenario.alternative_perspectives?.perspectives?.length || 0;

  const responseSummaryHtml = session.custom_response
    ? `
      <div class="mq-eyebrow" style="margin-bottom: 4px;">Your custom response</div>
      <p class="mq-body" style="color: var(--mq-text); white-space: pre-wrap;">${escapeHtml(session.custom_response)}</p>
    `
    : `
      <div class="mq-eyebrow" style="margin-bottom: 4px;">Selected option (${escapeHtml(session.selected_option_id || '—')})</div>
      <p class="mq-body" style="color: var(--mq-text);">${escapeHtml(session.selected_option_text || '')}</p>
    `;

  return `
    <div class="mq-view">
      <div class="mq-stepper">
        <span class="mq-badge mq-badge-teal">Session Saved</span>
        ${renderStepper('complete')}
      </div>

      <section class="mq-card">
        <div class="mq-meta-row">
          <span class="mq-badge">${escapeHtml(categoryMeta.label)}</span>
          ${renderSkillTags(scenario.skill_tags)}
        </div>

        <h1 class="mq-heading">Scenario Completed: ${escapeHtml(scenario.title)}</h1>
        <p class="mq-body">
          Thank you for taking time to explore this situation. Your engagement record has been saved
          with no grades or scores attached.
        </p>

        <div class="mq-selected-summary" style="margin-top: 18px;">
          ${responseSummaryHtml}
        </div>

        <div class="mq-status-grid">
          <div class="mq-status-item">
            <div class="mq-status-label">Detailed explanation</div>
            <div class="mq-status-value">${session.detailed_explanation_viewed ? 'Explored' : 'Not viewed'}</div>
          </div>
          <div class="mq-status-item">
            <div class="mq-status-label">Alternative perspectives</div>
            <div class="mq-status-value">
              ${
                session.alternative_perspectives_viewed
                  ? `Explored (${exploredCount}${totalPerspectives ? ` / ${totalPerspectives}` : ''})`
                  : 'Not explored'
              }
            </div>
          </div>
          <div class="mq-status-item">
            <div class="mq-status-label">Reflection</div>
            <div class="mq-status-value">${session.reflection_completed ? 'Completed' : 'Optional / skipped'}</div>
          </div>
        </div>

        <div class="mq-actions">
          <button type="button" class="mq-btn mq-btn-primary" data-action="continue-next">
            ${hasMoreScenarios ? 'Continue to another scenario' : 'Explore another scenario'}
          </button>
          <button type="button" class="mq-btn mq-btn-secondary" data-action="go-home">
            Back to Real Life Mode
          </button>
          <button type="button" class="mq-btn mq-btn-ghost" data-action="open-activity">
            View Your Activity
          </button>
        </div>
      </section>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/*  Activity / Progress Dashboard (Non-Clinical Engagement Indicators)        */
/* -------------------------------------------------------------------------- */

export function renderActivityView(summary, categories) {
  const maxCatCount = Math.max(
    1,
    ...Object.values(summary.byCategory || {}),
    ...categories.map((c) => c.count)
  );

  const categoryBarsHtml = categories
    .map(({ key }) => {
      const meta = getCategoryMeta(key);
      const count = summary.byCategory[key] || 0;
      const pct = Math.round((count / maxCatCount) * 100);
      return `
        <div class="mq-bar-row">
          <span>${escapeHtml(meta.label)}</span>
          <div class="mq-bar-track" aria-hidden="true">
            <div class="mq-bar-fill" style="width: ${pct}%"></div>
          </div>
          <span class="mq-muted" style="text-align: right;">${count}</span>
        </div>
      `;
    })
    .join('');

  const topSkillsHtml =
    summary.topSkills.length > 0
      ? summary.topSkills
          .map(
            (s) =>
              `<span class="mq-tag">${escapeHtml(formatLabel(s.tag))} &middot; ${s.count}</span>`
          )
          .join('')
      : `<span class="mq-small mq-muted">Complete a scenario to see frequently explored skills.</span>`;

  const historyHtml =
    summary.recentSessions.length > 0
      ? summary.recentSessions
          .map((item) => {
            const meta = getCategoryMeta(item.scenario_category);
            const approach = item.custom_response
              ? 'Custom response'
              : `Option ${item.selected_option_id || '—'}`;
            return `
              <div class="mq-history-item">
                <div>
                  <div style="font-weight: 600;">${escapeHtml(item.scenario_title || item.scenario_id)}</div>
                  <div class="mq-small mq-muted">
                    ${escapeHtml(meta.label)} &middot; ${escapeHtml(approach)}
                    ${item.reflection_completed ? ' &middot; Reflection completed' : ''}
                  </div>
                </div>
                <div class="mq-small mq-muted">${escapeHtml(formatDateShort(item.completed_at || item.started_at))}</div>
              </div>
            `;
          })
          .join('')
      : `<p class="mq-body mq-muted">No completed sessions yet. Start any scenario to begin tracking your participation.</p>`;

  return `
    <div class="mq-view">
      <div class="mq-stepper">
        <button type="button" class="mq-btn mq-btn-ghost mq-btn-sm" data-action="go-home">
          &larr; Back to Real Life Mode
        </button>
      </div>

      <section class="mq-card">
        <div class="mq-eyebrow">Engagement Overview</div>
        <h1 class="mq-heading">Your Activity</h1>
        <p class="mq-body">
          These indicators reflect your participation in Real Life Mode. They are not diagnostic,
          clinical, or psychological measurements.
        </p>

        <div class="mq-metrics-grid">
          <div class="mq-metric-card">
            <div class="mq-metric-value">${summary.totalCompleted}</div>
            <div class="mq-metric-label">Total sessions completed</div>
          </div>
          <div class="mq-metric-card">
            <div class="mq-metric-value">${summary.uniqueCompleted} / ${summary.totalAvailable}</div>
            <div class="mq-metric-label">Unique scenarios explored</div>
          </div>
          <div class="mq-metric-card">
            <div class="mq-metric-value">${summary.reflectionsCompleted}</div>
            <div class="mq-metric-label">Reflections completed</div>
          </div>
          <div class="mq-metric-card">
            <div class="mq-metric-value">${summary.perspectivesExplored}</div>
            <div class="mq-metric-label">Sessions with perspectives</div>
          </div>
        </div>

        <div class="mq-subcard">
          <h2 class="mq-subheading">Completed by Category</h2>
          ${categoryBarsHtml}
        </div>

        <div class="mq-subcard" style="margin-top: 14px;">
          <h2 class="mq-subheading">Frequently Explored Skills</h2>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px;">
            ${topSkillsHtml}
          </div>
        </div>

        <div class="mq-subcard" style="margin-top: 14px;">
          <h2 class="mq-subheading">Recent Participation</h2>
          <div class="mq-history-list">
            ${historyHtml}
          </div>
        </div>
      </section>
    </div>
  `;
}

/* -------------------------------------------------------------------------- */
/*  Error / Local File Fallback View                                          */
/* -------------------------------------------------------------------------- */

export function renderLoadErrorView(message) {
  return `
    <div class="mq-view">
      <section class="mq-card">
        <div class="mq-eyebrow">Data Source</div>
        <h1 class="mq-heading">Could not load scenario JSON automatically</h1>
        <p class="mq-body" style="margin-bottom: 12px;">
          ${escapeHtml(message)}
        </p>
        <p class="mq-body mq-small mq-muted">
          If you opened <code>index.html</code> directly as a <code>file://</code> URL, your browser
          may block automatic JSON fetching. You can either run a local server in this folder or load
          <code>mindquest_real_life_scenarios_v2.json</code> below.
        </p>
        <div class="mq-actions">
          <label class="mq-btn mq-btn-primary mq-file-label">
            <span>Select Scenario JSON File</span>
            <input type="file" accept=".json,application/json" id="json-file-input" class="mq-sr-only" />
          </label>
          <button type="button" class="mq-btn mq-btn-secondary" data-action="retry-load">
            Retry automatic load
          </button>
        </div>
      </section>
    </div>
  `;
}
