import { useEffect, useMemo, useState } from 'react';
import { api } from './services/api';
import './App.css';

function StatusBadge({ label }) {
  return <span className={`badge badge-${label.toLowerCase()}`}>{label}</span>;
}

function HistoryStrip({ history }) {
  return (
    <div className="history-strip" aria-label="Recent test history">
      {history.map((item) => (
        <span
          key={item.id}
          className={`history-cell ${item.status}`}
          title={`${item.commitSha}: ${item.status}`}
        >
          {item.status === 'pass' ? 'P' : 'F'}
        </span>
      ))}
    </div>
  );
}

export default function App() {
  const [tests, setTests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [runModalOpen, setRunModalOpen] = useState(false);
  const [runForm, setRunForm] = useState({
    commitSha: '',
    branch: '',
    results: [{ testName: '', status: 'pass', durationMs: '' }]
  });
  const [submittingRun, setSubmittingRun] = useState(false);
  const [runError, setRunError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('flakiness');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadTests() {
    setLoading(true);
    setError('');
    try {
      const data = await api.getTests({ search, status, sort, order: 'desc' });
      setTests(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timeout = setTimeout(loadTests, 150);
    return () => clearTimeout(timeout);
  }, [search, status, sort]);

  useEffect(() => {
    if (!runModalOpen) return undefined;
    function closeOnEscape(event) {
      if (event.key === 'Escape') setRunModalOpen(false);
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [runModalOpen]);

  function updateRunResult(index, field, value) {
    setRunForm((form) => ({
      ...form,
      results: form.results.map((result, resultIndex) =>
        resultIndex === index ? { ...result, [field]: value } : result
      )
    }));
  }

  async function submitRun(event) {
    event.preventDefault();
    setSubmittingRun(true);
    setRunError('');
    setSuccess('');
    const payload = {
      commitSha: runForm.commitSha,
      ...(runForm.branch.trim() === '' ? {} : { branch: runForm.branch }),
      results: runForm.results.map(({ testName, status: resultStatus, durationMs }) => ({
        testName,
        status: resultStatus,
        ...(durationMs === '' ? {} : { durationMs: Number(durationMs) })
      }))
    };
    try {
      const created = await api.createRun(payload);
      setRunModalOpen(false);
      setRunForm({
        commitSha: '',
        branch: '',
        results: [{ testName: '', status: 'pass', durationMs: '' }]
      });
      setSuccess(`Run logged: ${created.testsRecorded} test results recorded.`);
      await loadTests();
    } catch (err) {
      setRunError(err.message);
    } finally {
      setSubmittingRun(false);
    }
  }

  async function openTest(test) {
    setError('');
    try {
      setSelected(await api.getTest(test.id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleQuarantine(test) {
    try {
      const updated = await api.setQuarantine(test.id, !test.quarantined);
      setTests((items) => items.map((item) =>
        item.id === updated.id ? { ...item, quarantined: updated.quarantined } : item
      ));
      if (selected?.id === updated.id) {
        setSelected((item) => ({ ...item, quarantined: updated.quarantined }));
      }
    } catch (err) {
      setError(err.message);
    }
  }

  const summary = useMemo(() => ({
    total: tests.length,
    flaky: tests.filter((test) => test.label === 'Flaky').length,
    quarantined: tests.filter((test) => test.quarantined).length,
    top: [...tests].sort((a, b) => b.flakiness - a.flakiness).slice(0, 5)
  }), [tests]);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">CI reliability</p>
          <h1>FlakeGuard</h1>
        </div>
        <div className="topbar-actions">
          <button
            className="primary-button"
            onClick={() => { setRunError(''); setRunModalOpen(true); }}
          >
            Log run
          </button>
          <button className="retry-button" onClick={loadTests}>Refresh</button>
        </div>
      </header>

      {success && <div className="success-banner" role="status">{success}</div>}
      <section className="summary-grid">
        <article><span>Total tests</span><strong>{summary.total}</strong></article>
        <article><span>Flaky tests</span><strong>{summary.flaky}</strong></article>
        <article><span>Quarantined</span><strong>{summary.quarantined}</strong></article>
      </section>

      <section className="top-flaky">
        <h2>Top 5 flakiest</h2>
        {summary.top.length ? (
          <ol>{summary.top.map((test) => (
            <li key={test.id} onClick={() => openTest(test)}>
              <span>{test.name}</span><strong>{Math.round(test.flakiness * 100)}%</strong>
            </li>
          ))}</ol>
        ) : <p className="muted">No test data yet.</p>}
      </section>

      <section className="filter-bar">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search test name..."
          aria-label="Search test name"
        />
        <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter status">
          <option value="">All statuses</option>
          <option value="stable">Stable</option>
          <option value="suspect">Suspect</option>
          <option value="flaky">Flaky</option>
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort tests">
          <option value="flakiness">Flakiness</option>
          <option value="name">Name</option>
          <option value="totalRuns">Total runs</option>
        </select>
      </section>

      {error && <div className="error-banner" role="alert">{error} <button onClick={loadTests}>Retry</button></div>}
      {loading ? (
        <div className="loader">Loading test results...</div>
      ) : tests.length === 0 ? (
        <div className="empty-state">
          <h2>No tests found</h2>
          <p>Seed demo data or ingest a CI run to get started.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Test</th><th>Runs</th><th>Flakiness</th><th>Status</th><th>Quarantine</th></tr></thead>
            <tbody>
              {tests.map((test) => (
                <tr key={test.id} onClick={() => openTest(test)}>
                  <td className="test-name">{test.name}</td>
                  <td>{test.totalRuns}</td>
                  <td>
                    <div className="score-cell">
                      <span>{Math.round(test.flakiness * 100)}%</span>
                      <div className="score-track"><div style={{ width: `${test.flakiness * 100}%` }} /></div>
                    </div>
                  </td>
                  <td><StatusBadge label={test.label} /></td>
                  <td>
                    <button
                      className={test.quarantined ? 'toggle active' : 'toggle'}
                      onClick={(event) => { event.stopPropagation(); toggleQuarantine(test); }}
                    >
                      {test.quarantined ? 'Quarantined' : 'Quarantine'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <aside className="detail-panel" aria-label="Test details">
          <button className="close-button" onClick={() => setSelected(null)} aria-label="Close details">×</button>
          <p className="eyebrow">Test detail</p>
          <h2>{selected.name}</h2>
          <StatusBadge label={selected.label} />
          <div className="detail-score">
            <strong>{Math.round(selected.flakiness * 100)}%</strong>
            <span>{selected.flakyCommits} of {selected.totalCommits} commits flipped</span>
          </div>
          <h3>Recent history</h3>
          <HistoryStrip history={selected.history || []} />
          <button
            className={selected.quarantined ? 'toggle active' : 'toggle'}
            onClick={() => toggleQuarantine(selected)}
          >
            {selected.quarantined ? 'Remove from quarantine' : 'Add to quarantine'}
          </button>
        </aside>
      )}

      {runModalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !submittingRun) setRunModalOpen(false);
        }}>
          <section className="run-modal" role="dialog" aria-modal="true" aria-labelledby="run-modal-title">
            <button
              className="close-button"
              onClick={() => setRunModalOpen(false)}
              aria-label="Close log run form"
              disabled={submittingRun}
            >
              ×
            </button>
            <p className="eyebrow">Record CI results</p>
            <h2 id="run-modal-title">Log run</h2>
            <form onSubmit={submitRun}>
              <div className="run-fields">
                <label>
                  Commit SHA
                  <input
                    value={runForm.commitSha}
                    onChange={(event) => setRunForm((form) => ({ ...form, commitSha: event.target.value }))}
                    placeholder="e.g. a1b2c3d"
                    required
                  />
                </label>
                <label>
                  Branch <span className="optional-label">optional</span>
                  <input
                    value={runForm.branch}
                    onChange={(event) => setRunForm((form) => ({ ...form, branch: event.target.value }))}
                    placeholder="main"
                  />
                </label>
              </div>

              <div className="results-heading">
                <h3>Test results</h3>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setRunForm((form) => ({
                    ...form,
                    results: [...form.results, { testName: '', status: 'pass', durationMs: '' }]
                  }))}
                >
                  + Add test
                </button>
              </div>
              <div className="run-results">
                {runForm.results.map((result, index) => (
                  <div className="run-result-row" key={index}>
                    <label className="result-name">
                      Test name
                      <input
                        value={result.testName}
                        onChange={(event) => updateRunResult(index, 'testName', event.target.value)}
                        placeholder="e.g. checkout completes"
                        required
                      />
                    </label>
                    <label>
                      Status
                      <select
                        value={result.status}
                        onChange={(event) => updateRunResult(index, 'status', event.target.value)}
                      >
                        <option value="pass">Pass</option>
                        <option value="fail">Fail</option>
                      </select>
                    </label>
                    <label>
                      Duration (ms)
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={result.durationMs}
                        onChange={(event) => updateRunResult(index, 'durationMs', event.target.value)}
                        placeholder="Optional"
                      />
                    </label>
                    <button
                      type="button"
                      className="remove-result"
                      onClick={() => setRunForm((form) => ({
                        ...form,
                        results: form.results.filter((_, resultIndex) => resultIndex !== index)
                      }))}
                      disabled={runForm.results.length === 1}
                      aria-label={`Remove test result ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              {runError && <p className="form-error" role="alert">{runError}</p>}
              <div className="modal-actions">
                <button
                  type="button"
                  className="retry-button"
                  onClick={() => setRunModalOpen(false)}
                  disabled={submittingRun}
                >
                  Cancel
                </button>
                <button className="primary-button" type="submit" disabled={submittingRun}>
                  {submittingRun ? 'Saving…' : 'Save run'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
