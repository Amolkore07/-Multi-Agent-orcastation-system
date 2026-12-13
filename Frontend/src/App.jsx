import { useState } from 'react';

// ── SVG Icons ────────────────────────────────────────────────
const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const TokenIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const ChevronIcon = ({ open }) => (
  <svg className={`log-item__chevron${open ? ' log-item__chevron--open' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const AlertIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const CompareIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
    <rect x="2" y="3" width="8" height="18" rx="2" />
    <rect x="14" y="3" width="8" height="18" rx="2" />
  </svg>
);

const LogsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: 18, height: 18 }}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);


// ── Agent definitions ────────────────────────────────────────
const AGENTS = [
  { key: 'planner',    name: 'Planner Agent',    number: 1, description: 'Breaks query into subtasks' },
  { key: 'researcher', name: 'Researcher Agent', number: 2, description: 'Gathers relevant knowledge' },
  { key: 'executor',   name: 'Executor Agent',   number: 3, description: 'Drafts the full answer' },
  { key: 'critic',     name: 'Critic Agent',     number: 4, description: 'Reviews and polishes' },
];


// ── AgentCard component ──────────────────────────────────────
function AgentCard({ agent, data, isRunning, isFinal }) {
  const [copied, setCopied] = useState(false);

  const status = data ? 'done' : isRunning ? 'running' : 'waiting';

  const handleCopy = async () => {
    if (!data?.output) return;
    await navigator.clipboard.writeText(data.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cardClass = [
    'agent-card',
    isFinal && data ? 'agent-card--final' : '',
    isRunning ? 'agent-card--active' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClass}>
      <div className="agent-card__header">
        <div className="agent-card__left">
          <div className="agent-card__number">{agent.number}</div>
          <span className="agent-card__name">{agent.name}</span>
        </div>
        <div className="agent-card__right">
          {data && (
            <div className="metrics">
              <span className="metrics__item">
                <ClockIcon /> {data.timeMs}ms
              </span>
              <span className="metrics__item">
                <TokenIcon /> {data.tokens?.total_tokens || 0} tokens
              </span>
            </div>
          )}
          <span className={`badge badge--${status}`}>
            {status === 'waiting' && '● Waiting'}
            {status === 'running' && '◉ Running...'}
            {status === 'done' && '✓ Done'}
          </span>
          {isFinal && data && (
            <button
              className={`btn-copy${copied ? ' btn-copy--copied' : ''}`}
              onClick={handleCopy}
              title="Copy final answer"
            >
              {copied ? <><CheckIcon /> Copied</> : <><CopyIcon /> Copy</>}
            </button>
          )}
        </div>
      </div>

      {status === 'waiting' && (
        <div className="agent-card__placeholder">
          Waiting for pipeline to reach this agent…
        </div>
      )}

      {status === 'running' && (
        <div className="spinner">
          <div className="spinner__dots">
            <div className="spinner__dot" />
            <div className="spinner__dot" />
            <div className="spinner__dot" />
          </div>
        </div>
      )}

      {status === 'done' && (
        <div className="agent-card__output">{data.output}</div>
      )}
    </div>
  );
}


// ── LogItem component ────────────────────────────────────────
function LogItem({ agent, prompt }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="log-item">
      <div className="log-item__header" onClick={() => setOpen(!open)}>
        <span className="log-item__name">{agent.name} — System Prompt</span>
        <ChevronIcon open={open} />
      </div>
      {open && <div className="log-item__body">{prompt}</div>}
    </div>
  );
}


// ── Main App ─────────────────────────────────────────────────
export default function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);     // { planner, researcher, executor, critic }
  const [singleResult, setSingleResult] = useState(null); // { output, timeMs, tokens }
  const [runningAgent, setRunningAgent] = useState(null); // 'planner' | 'researcher' | ...
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [showLogs, setShowLogs] = useState(false);

  // Simulate sequential agent completion by polling the backend
  // But since the backend returns all at once, we'll do a progressive reveal
  const handleRun = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);
    setResults(null);
    setSingleResult(null);

    try {
      // Start the multi-agent orchestration
      setRunningAgent('planner');

      const orchestratePromise = fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      }).then(async r => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.error || `Server error: ${r.status}`);
        return data;
      });

      // If compare mode, also fire single LLM
      let singlePromise = null;
      if (compareMode) {
        singlePromise = fetch('/api/single', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        }).then(async r => {
          const data = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(data.error || `Server error: ${r.status}`);
          return data;
        });
      }

      const data = await orchestratePromise;

      if (data.error) throw new Error(data.error);

      // Progressive reveal: show each agent's result with a short delay
      const agentOrder = ['planner', 'researcher', 'executor', 'critic'];
      for (let i = 0; i < agentOrder.length; i++) {
        const key = agentOrder[i];
        setRunningAgent(key);
        await delay(400); // brief visual delay between agents
        setResults(prev => ({ ...prev, [key]: data[key] }));
      }

      // Single result for compare mode
      if (singlePromise) {
        const singleData = await singlePromise;
        if (!singleData.error) {
          setSingleResult(singleData);
        }
      }

      setRunningAgent(null);
    } catch (err) {
      setError(err.message);
      setRunningAgent(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Determine pipeline status for the visualization strip
  const getPipelineStatus = (agentKey) => {
    if (results?.[agentKey]) return 'done';
    if (runningAgent === agentKey) return 'active';
    return '';
  };

  // Determine which agent card is currently "running" visually
  const isAgentRunning = (agentKey) => {
    if (!isLoading) return false;
    // The running agent is the one currently set
    return runningAgent === agentKey && !results?.[agentKey];
  };

  return (
    <div className="app-container">
      {/* ── Header ──────────────────────────────────────── */}
      <header className="header">
        <div className="header__logo">
          <svg className="header__icon" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="#00A8CC" opacity="0.12" />
            <path d="M12 28V18l8-6 8 6v10" stroke="#00A8CC" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="21" r="3" stroke="#00A8CC" strokeWidth="2" />
            <path d="M20 12v-2M14 14l-1.5-1.5M26 14l1.5-1.5" stroke="#00A8CC" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <h1 className="header__title">AgentFlow</h1>
        </div>
        <p className="header__subtitle">Multi-Agent AI Orchestration</p>
      </header>

      {/* ── Pipeline Visualization ──────────────────────── */}
      <div className="pipeline-viz">
        {AGENTS.map((agent, i) => (
          <div className="pipeline-step" key={agent.key}>
            <div className={`pipeline-node ${getPipelineStatus(agent.key)}`}>
              {agent.name.replace(' Agent', '')}
            </div>
            {i < AGENTS.length - 1 && (
              <div className="pipeline-arrow"><ArrowIcon /></div>
            )}
          </div>
        ))}
      </div>

      {/* ── Input Section ───────────────────────────────── */}
      <div className="input-section">
        <textarea
          id="query-input"
          className="query-textarea"
          placeholder="Ask anything… e.g. &quot;Explain how neural networks learn&quot; or &quot;Compare REST vs GraphQL&quot;"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleRun();
          }}
        />
        <div className="input-controls">
          <button
            id="btn-run"
            className="btn-run"
            onClick={handleRun}
            disabled={isLoading || !query.trim()}
          >
            <PlayIcon />
            {isLoading ? 'Running…' : 'Run Agents'}
          </button>
          <div className="toggle-group">
            <label className="toggle" htmlFor="toggle-compare">
              <input
                type="checkbox"
                id="toggle-compare"
                checked={compareMode}
                onChange={e => setCompareMode(e.target.checked)}
              />
              <span className="toggle__track" />
              Compare Mode
            </label>
            <label className="toggle" htmlFor="toggle-logs">
              <input
                type="checkbox"
                id="toggle-logs"
                checked={showLogs}
                onChange={e => setShowLogs(e.target.checked)}
              />
              <span className="toggle__track" />
              Agent Logs
            </label>
          </div>
        </div>
      </div>

      {/* ── Error ───────────────────────────────────────── */}
      {error && (
        <div className="error-alert">
          <AlertIcon />
          {error}
        </div>
      )}

      {/* ── Agent Cards ─────────────────────────────────── */}
      <div className="agents-grid">
        {AGENTS.map(agent => (
          <AgentCard
            key={agent.key}
            agent={agent}
            data={results?.[agent.key]}
            isRunning={isAgentRunning(agent.key)}
            isFinal={agent.key === 'critic'}
          />
        ))}
      </div>

      {/* ── Compare Mode ────────────────────────────────── */}
      {compareMode && results?.critic && (
        <div className="compare-section">
          <h2 className="compare-section__title">
            <CompareIcon />
            Compare: Single LLM vs Multi-Agent
          </h2>
          <div className="compare-grid">
            <div className="compare-card">
              <div className="compare-card__label">Single LLM Response</div>
              <div className="compare-card__body">
                {singleResult
                  ? singleResult.output
                  : 'Loading single LLM response…'}
              </div>
              {singleResult && (
                <div className="compare-card__metrics metrics">
                  <span className="metrics__item">
                    <ClockIcon /> {singleResult.timeMs}ms
                  </span>
                  <span className="metrics__item">
                    <TokenIcon /> {singleResult.tokens?.total_tokens || 0} tokens
                  </span>
                </div>
              )}
            </div>
            <div className="compare-card compare-card--multi">
              <div className="compare-card__label">Multi-Agent (Critic Output)</div>
              <div className="compare-card__body">
                {results.critic.output}
              </div>
              <div className="compare-card__metrics metrics">
                <span className="metrics__item">
                  <ClockIcon />
                  {(results.planner?.timeMs || 0) +
                    (results.researcher?.timeMs || 0) +
                    (results.executor?.timeMs || 0) +
                    (results.critic?.timeMs || 0)}ms total
                </span>
                <span className="metrics__item">
                  <TokenIcon />
                  {(results.planner?.tokens?.total_tokens || 0) +
                    (results.researcher?.tokens?.total_tokens || 0) +
                    (results.executor?.tokens?.total_tokens || 0) +
                    (results.critic?.tokens?.total_tokens || 0)} total tokens
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Agent Logs ──────────────────────────────────── */}
      {showLogs && results && (
        <div className="logs-panel">
          <h2 className="logs-panel__title">
            <LogsIcon />
            Agent System Prompts
          </h2>
          <div className="logs-grid">
            {AGENTS.map(agent =>
              results[agent.key] ? (
                <LogItem
                  key={agent.key}
                  agent={agent}
                  prompt={results[agent.key].systemPrompt}
                />
              ) : null
            )}
          </div>
        </div>
      )}
    </div>
  );
}


// ── Utility ──────────────────────────────────────────────────
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
