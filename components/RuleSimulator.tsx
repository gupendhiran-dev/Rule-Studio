'use client';
import { useState } from 'react';
import { X, Search, CheckCircle2, XCircle, ChevronRight, ChevronDown, FlaskConical, Zap, Eye, AlertTriangle } from 'lucide-react';
import { MOCK_RULESETS, MOCK_TRANSACTIONS } from "@/lib/mock-data";;
import { simulateRule, type SimulationResult, type Rule } from '@/lib/rule-engine';

type Props = {
  onClose: () => void;
  preSelectedRule?: Partial<Rule> | null;
};

const DEMO_TRANSACTION_IDS = [
  { id: 'adce849a-0575-4d72-89c0-28a44b94636c', label: 'Colombia ID - Warning (Score 50)' },
  { id: 'd87c809b-15d6-40fa-8d3f-3c88f22e55cd', label: 'Germany Passport - Clean Pass' },
  { id: 'b3a91c40-2e7f-44a1-b8c5-f6e8d2194821', label: 'USA DL - Rejected (PO BOX + Age<18)' },
  { id: 'c7f2a831-9b4e-4d62-a1f0-8e3c5b7d9012', label: 'UK Passport - Under 18 Warning' },
];

export default function RuleSimulator({ onClose, preSelectedRule }: Props) {
  const [txId, setTxId] = useState('');
  const [loadedTx, setLoadedTx] = useState<any>(null);
  const [txError, setTxError] = useState('');
  const [results, setResults] = useState<SimulationResult[]>([]);
  const [executed, setExecuted] = useState(false);
  const [expandedFacts, setExpandedFacts] = useState(false);
  const [expandedResult, setExpandedResult] = useState<string | null>(null);
  const [selectedRules, setSelectedRules] = useState<Set<string>>(new Set(MOCK_RULESETS[0].rules.map(r => r.id)));

  const ruleset = MOCK_RULESETS[0];

  function loadTransaction() {
    const tx = MOCK_TRANSACTIONS[txId.trim()];
    if (!tx) {
      setTxError('Transaction not found. Try one of the demo IDs below.');
      setLoadedTx(null);
      return;
    }
    setTxError('');
    setLoadedTx(tx);
    setExecuted(false);
    setResults([]);
  }

  function loadDefault() {
    const id = 'adce849a-0575-4d72-89c0-28a44b94636c';
    setTxId(id);
    const tx = MOCK_TRANSACTIONS[id];
    setLoadedTx(tx);
    setTxError('');
    setExecuted(false);
    setResults([]);
  }

  function execute() {
    if (!loadedTx) return;
    const rulesToRun = preSelectedRule
      ? [preSelectedRule as Rule]
      : ruleset.rules.filter(r => selectedRules.has(r.id));
    const sims = rulesToRun.map(rule => simulateRule(rule as Rule, loadedTx.facts));
    setResults(sims);
    setExecuted(true);
  }

  const triggeredCount = results.filter(r => r.triggered).length;
  const totalScore = results.reduce((s, r) => s + r.scoreContribution, loadedTx?.finalScore || 0);

  function toggleRule(id: string) {
    setSelectedRules(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-jumio-border">
          <div className="flex items-center gap-2">
            <FlaskConical size={18} className="text-jumio-green" />
            <h2 className="font-semibold text-jumio-text">
              {preSelectedRule ? `Test Rule: ${preSelectedRule.name}` : 'Jumio Default Ruleset Testing'}
            </h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-1"><X size={18} /></button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Left: rule selector (only for full ruleset test) */}
          {!preSelectedRule && (
            <div className="w-64 border-r border-jumio-border overflow-auto p-4">
              <div className="flex items-center gap-2 mb-3">
                <input
                  type="checkbox"
                  checked={selectedRules.size === ruleset.rules.length}
                  onChange={() => {
                    if (selectedRules.size === ruleset.rules.length) setSelectedRules(new Set());
                    else setSelectedRules(new Set(ruleset.rules.map(r => r.id)));
                  }}
                  className="accent-jumio-green"
                />
                <span className="text-sm font-medium">All</span>
              </div>
              <div className="space-y-1">
                {ruleset.rules.map(r => (
                  <label key={r.id} className="flex items-start gap-2 text-xs p-1 hover:bg-gray-50 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedRules.has(r.id)}
                      onChange={() => toggleRule(r.id)}
                      className="mt-0.5 accent-jumio-green"
                    />
                    <span className="text-jumio-text leading-snug">{r.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Main content */}
          <div className="flex-1 overflow-auto p-5 space-y-4">
            {/* Transaction loader */}
            <div>
              <div className="flex gap-2 mb-2">
                <input
                  className="input flex-1 text-sm"
                  placeholder="Enter a Transaction ID..."
                  value={txId}
                  onChange={e => setTxId(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && loadTransaction()}
                />
                <button onClick={loadTransaction} className="btn-secondary text-sm">
                  <Search size={14} /> Load
                </button>
                <button onClick={loadDefault} className="btn-primary text-sm">Default</button>
              </div>

              {/* Demo IDs */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                <p className="text-xs font-medium text-blue-800 mb-2">📋 Demo Transaction IDs:</p>
                <div className="space-y-1">
                  {DEMO_TRANSACTION_IDS.map(d => (
                    <button
                      key={d.id}
                      onClick={() => { setTxId(d.id); const tx = MOCK_TRANSACTIONS[d.id]; setLoadedTx(tx); setTxError(''); setExecuted(false); setResults([]); }}
                      className="block text-left w-full text-xs text-blue-700 hover:text-blue-900 font-mono"
                    >
                      {d.id} <span className="text-blue-500 font-sans not-italic">— {d.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              {txError && <p className="text-xs text-jumio-red mt-1">{txError}</p>}
            </div>

            {/* Field filtering / facts */}
            {loadedTx && (
              <div className="card">
                <button
                  onClick={() => setExpandedFacts(v => !v)}
                  className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium"
                >
                  <div className="flex items-center gap-2">
                    <span>Field Filtering</span>
                    <span className="badge badge-blue">{Object.keys(loadedTx.facts).length * 2} field references found</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge badge-green text-xs">Facts filter on</span>
                    {expandedFacts ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </div>
                </button>
                {expandedFacts && (
                  <div className="px-4 pb-4 border-t border-jumio-border">
                    <div className="mt-3 space-y-2 text-xs font-mono">
                      <div className="text-jumio-text-muted font-medium">facts &#123;{Object.keys(loadedTx.facts).length}&#125;</div>
                      {Object.entries(loadedTx.facts).map(([key, val]: [string, any]) => (
                        <div key={key} className="ml-4">
                          <span className="text-purple-600">{key}</span>
                          {typeof val === 'object' && val !== null ? (
                            <div className="ml-4">
                              {Object.entries(val).map(([k2, v2]) => (
                                <div key={k2}>
                                  <span className="text-gray-500">{k2}</span>: <span className="text-jumio-green">{String(v2)}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span>: <span className="text-jumio-green">{String(val)}</span></span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Output / Results */}
            {executed && (
              <div className="space-y-3">
                {/* Summary */}
                <div className="card p-4 bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-sm">Simulation Results</span>
                    <div className="flex items-center gap-3">
                      <span className="badge badge-green">{triggeredCount} triggered</span>
                      <span className="badge badge-gray">{results.length - triggeredCount} not triggered</span>
                    </div>
                  </div>
                  {/* Score bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-jumio-text-muted">Computed Risk Score</span>
                      <span className="font-bold text-lg">{Math.min(100, totalScore)}</span>
                    </div>
                    <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full score-bar-fill ${totalScore >= 70 ? 'bg-jumio-red' : totalScore >= 30 ? 'bg-jumio-orange' : 'bg-jumio-green'}`}
                        style={{ width: `${Math.min(100, totalScore)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-jumio-text-muted mt-0.5">
                      <span>0</span><span>29</span><span>70</span><span>100</span>
                    </div>
                  </div>
                </div>

                {/* Per-rule results */}
                {results.map(r => (
                  <div key={r.ruleId} className={`card border-l-4 ${r.triggered ? 'border-l-jumio-green' : 'border-l-gray-200'}`}>
                    <button
                      onClick={() => setExpandedResult(expandedResult === r.ruleId ? null : r.ruleId)}
                      className="w-full flex items-center justify-between px-4 py-3 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        {r.triggered
                          ? <CheckCircle2 size={16} className="text-jumio-green" />
                          : <XCircle size={16} className="text-gray-400" />}
                        <span className="font-medium">{r.ruleName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {r.triggered && <span className="badge badge-green">+{r.scoreContribution} score</span>}
                        <span className={`text-xs font-semibold ${r.triggered ? 'text-jumio-green' : 'text-jumio-text-muted'}`}>
                          {r.triggered ? 'TRIGGERED' : 'NOT TRIGGERED'}
                        </span>
                        {expandedResult === r.ruleId ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </div>
                    </button>
                    {expandedResult === r.ruleId && (
                      <div className="px-4 pb-4 border-t border-jumio-border space-y-3">
                        {/* Condition breakdown */}
                        <div className="mt-3 space-y-2">
                          {r.conditionResults.map((cr, i) => (
                            <div key={cr.conditionId} className={`flex items-start gap-2 p-2 rounded text-xs ${cr.passed ? 'bg-green-50' : 'bg-red-50'}`}>
                              {cr.passed
                                ? <CheckCircle2 size={13} className="text-jumio-green mt-0.5 shrink-0" />
                                : <XCircle size={13} className="text-jumio-red mt-0.5 shrink-0" />}
                              <div>
                                <span className="font-mono text-gray-700">{cr.field}</span>
                                <span className="mx-1 text-gray-500">{cr.operator}</span>
                                {cr.value && <span className="font-mono text-gray-700">"{cr.value}"</span>}
                                <div className="text-gray-500 mt-0.5">{cr.reason}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                        {/* AI Explanation */}
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                          <div className="flex items-center gap-1 mb-1">
                            <Zap size={12} className="text-blue-600" />
                            <span className="text-xs font-semibold text-blue-800">AI Root Cause Analysis</span>
                          </div>
                          <p className="text-xs text-blue-700">{r.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {loadedTx && !executed && (
              <div className="text-center py-6 text-jumio-text-muted text-sm">
                Transaction loaded. Click <strong>Execute</strong> to run simulation.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-jumio-border bg-gray-50">
          <div className="text-xs text-jumio-text-muted">
            {loadedTx && <span>Transaction: <span className="font-mono">{loadedTx.id.slice(0, 20)}...</span></span>}
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="btn-secondary text-sm">Cancel</button>
            <button onClick={execute} disabled={!loadedTx} className="btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed">
              <Zap size={14} />
              Execute
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
