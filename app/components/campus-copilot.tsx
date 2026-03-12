"use client";

import { useState, useTransition } from "react";
import {
  AlertTriangle,
  Bot,
  CalendarClock,
  Clock3,
  FilePenLine,
  GraduationCap,
  MailCheck,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

import type {
  AnalysisResult,
  CampusScenario,
  PriorityBand,
} from "../../lib/types";

type CampusCopilotProps = {
  initialScenario: CampusScenario;
  initialResult: AnalysisResult;
};

function cloneScenario(input: CampusScenario) {
  return JSON.parse(JSON.stringify(input)) as CampusScenario;
}

function formatDateTime(value: string | null) {
  if (!value) {
    return "No hard deadline";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function bandLabel(band: PriorityBand) {
  return band.charAt(0).toUpperCase() + band.slice(1);
}

export function CampusCopilot({
  initialScenario,
  initialResult,
}: CampusCopilotProps) {
  const [scenario, setScenario] = useState(() => cloneScenario(initialScenario));
  const [result, setResult] = useState(initialResult);
  const [selectedId, setSelectedId] = useState(
    initialScenario.communications[0]?.id ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedCommunication =
    scenario.communications.find((item) => item.id === selectedId) ??
    scenario.communications[0];

  const urgentRate = Math.min(
    100,
    Math.round((result.summary.urgentTaskCount / Math.max(result.tasks.length, 1)) * 100),
  );

  function updateCommunication(field: "subject" | "body", value: string) {
    setScenario((current) => ({
      ...current,
      communications: current.communications.map((message) =>
        message.id === selectedCommunication?.id
          ? {
              ...message,
              [field]: value,
            }
          : message,
      ),
    }));
  }

  function resetScenario() {
    setScenario(cloneScenario(initialScenario));
    setResult(initialResult);
    setSelectedId(initialScenario.communications[0]?.id ?? "");
    setError(null);
  }

  function rerunAnalysis() {
    startTransition(async () => {
      try {
        setError(null);

        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(scenario),
        });

        if (!response.ok) {
          const failure = (await response.json()) as { error?: string; message?: string };
          throw new Error(failure.message ?? failure.error ?? "Analysis failed.");
        }

        const nextResult = (await response.json()) as AnalysisResult;
        setResult(nextResult);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unknown analysis error.",
        );
      }
    });
  }

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="eyebrow">
          <Sparkles size={16} />
          Nova-first student operations copilot
        </div>
        <div className="hero-copy">
          <div>
            <h1>Nova Campus Copilot</h1>
            <p className="hero-summary">
              Turns messy college, scholarship, and aid messages into a grounded
              action plan with deadlines, risk flags, and ready-to-send drafts.
            </p>
          </div>
          <div className="hero-actions">
            <button className="primary-button" onClick={rerunAnalysis} type="button">
              <RefreshCw size={16} className={isPending ? "spin" : ""} />
              {isPending ? "Re-running" : "Run analysis"}
            </button>
            <button className="secondary-button" onClick={resetScenario} type="button">
              Load demo inbox
            </button>
          </div>
        </div>
        <div className="stat-grid">
          <article className="stat-card">
            <span>Messages processed</span>
            <strong>{scenario.communications.length}</strong>
            <p>Scholarship, aid, housing, and admissions updates in one inbox.</p>
          </article>
          <article className="stat-card">
            <span>Urgent workload</span>
            <strong>{result.summary.urgentTaskCount}</strong>
            <div className="meter" aria-hidden="true">
              <div className="meter-fill" style={{ width: `${urgentRate}%` }} />
            </div>
            <p>{urgentRate}% of detected tasks sit in the high-risk zone.</p>
          </article>
          <article className="stat-card">
            <span>Next deadline</span>
            <strong>{result.summary.nextDeadlineLabel}</strong>
            <p>Use this as the first checkpoint in the student action plan.</p>
          </article>
          <article className="stat-card">
            <span>Provider mode</span>
            <strong>{result.provider.label}</strong>
            <p>{result.provider.notes ?? "Grounded analysis with a Nova-ready adapter boundary."}</p>
          </article>
        </div>
      </section>

      <section className="workspace-grid">
        <div className="column">
          <article className="glass-panel">
            <div className="panel-header">
              <div>
                <span className="section-kicker">Inbox ingestion</span>
                <h2>Source communications</h2>
              </div>
              <div className="chip-row">
                <span className="chip neutral">
                  <GraduationCap size={14} />
                  {scenario.student.name}
                </span>
                <span className="chip neutral">
                  <MailCheck size={14} />
                  {scenario.student.intendedMajor}
                </span>
              </div>
            </div>

            <div className="communication-list" role="list">
              {scenario.communications.map((message) => {
                const isActive = message.id === selectedCommunication?.id;
                return (
                  <button
                    className={`communication-card ${isActive ? "active" : ""}`}
                    key={message.id}
                    onClick={() => setSelectedId(message.id)}
                    type="button"
                  >
                    <div className="communication-meta">
                      <span className={`tag ${message.tag}`}>{message.tag.replace("-", " ")}</span>
                      <span>{formatDateTime(message.receivedAt)}</span>
                    </div>
                    <strong>{message.subject}</strong>
                    <p>{message.sender}</p>
                    <span className="communication-preview">{message.body}</span>
                  </button>
                );
              })}
            </div>

            {selectedCommunication ? (
              <div className="editor-panel">
                <div className="editor-heading">
                  <div>
                    <span className="section-kicker">Scenario editor</span>
                    <h3>Adjust a message and rerun the triage</h3>
                  </div>
                  <span className="chip subtle">{selectedCommunication.channel}</span>
                </div>

                <label className="field">
                  <span>Subject</span>
                  <input
                    onChange={(event) => updateCommunication("subject", event.target.value)}
                    type="text"
                    value={selectedCommunication.subject}
                  />
                </label>

                <label className="field">
                  <span>Message body</span>
                  <textarea
                    onChange={(event) => updateCommunication("body", event.target.value)}
                    rows={8}
                    value={selectedCommunication.body}
                  />
                </label>
              </div>
            ) : null}
          </article>
        </div>

        <div className="column">
          <article className="glass-panel result-panel">
            <div className="panel-header">
              <div>
                <span className="section-kicker">Grounded analysis</span>
                <h2>{result.summary.headline}</h2>
              </div>
              <div className="chip-row">
                <span className="chip success">
                  <Bot size={14} />
                  {result.provider.mode === "bedrock"
                    ? "Amazon Nova live"
                    : result.provider.label}
                </span>
                <span className="chip warn">
                  <ShieldAlert size={14} />
                  Evidence attached
                </span>
              </div>
            </div>

            <p className="summary-copy">{result.summary.narrative}</p>

            <div className="risk-grid">
              {result.summary.riskFlags.map((flag) => (
                <div className="risk-card" key={flag}>
                  <AlertTriangle size={18} />
                  <span>{flag}</span>
                </div>
              ))}
            </div>

            {error ? <p className="error-banner">{error}</p> : null}

            <div className="task-stack">
              {result.tasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <div className="task-header">
                    <div>
                      <span className={`band-chip ${task.priorityBand}`}>
                        {bandLabel(task.priorityBand)}
                      </span>
                      <h3>{task.title}</h3>
                    </div>
                    <div className="task-deadline">
                      <CalendarClock size={16} />
                      {formatDateTime(task.dueAt)}
                    </div>
                  </div>

                  <p className="task-copy">{task.recommendedAction}</p>
                  <p className="task-impact">{task.whyItMatters}</p>

                  <div className="evidence-list">
                    {task.evidence.map((evidence) => (
                      <button
                        className="evidence-card"
                        key={`${task.id}-${evidence.quote}`}
                        onClick={() => setSelectedId(evidence.communicationId)}
                        type="button"
                      >
                        <div>
                          <strong>{evidence.subject}</strong>
                          <span>{evidence.sender}</span>
                        </div>
                        <blockquote>{evidence.quote}</blockquote>
                        <p>{evidence.rationale}</p>
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </article>

          <div className="detail-grid">
            <article className="glass-panel compact-panel">
              <div className="panel-header">
                <div>
                  <span className="section-kicker">Deadline radar</span>
                  <h2>What lands next</h2>
                </div>
                <Clock3 size={18} className="panel-icon" />
              </div>
              <div className="timeline-list">
                {result.timeline.map((item) => (
                  <div className="timeline-item" key={item.id}>
                    <span className={`timeline-dot ${item.band}`} aria-hidden="true" />
                    <div>
                      <strong>{item.label}</strong>
                      <p>{formatDateTime(item.dueAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="glass-panel compact-panel">
              <div className="panel-header">
                <div>
                  <span className="section-kicker">Suggested drafts</span>
                  <h2>Follow-up messages</h2>
                </div>
                <FilePenLine size={18} className="panel-icon" />
              </div>
              <div className="draft-list">
                {result.followUpDrafts.map((draft) => (
                  <article className="draft-card" key={draft.id}>
                    <div className="draft-meta">
                      <strong>{draft.to}</strong>
                      <span className="chip subtle">{draft.tone}</span>
                    </div>
                    <p className="draft-subject">{draft.subject}</p>
                    <pre>{draft.body}</pre>
                  </article>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
