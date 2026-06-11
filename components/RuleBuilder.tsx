'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, ChevronDown, Info, Save, X, Code, Eye, EyeOff, PlayCircle } from 'lucide-react';
import { FACTS, OPERATORS, CATEGORIES, ACTIONS } from "@/lib/mock-data";
import { type Rule, type Condition, generateExpression } from "@/lib/rule-engine";

type Props = {
  rule?: Rule | null;
  onSave: (rule: Partial<Rule>) => void;
  onCancel: () => void;
  onRunTest: (rule: Partial<Rule>) => void;
};

let condCounter = 100;

function newCondition(connector: 'AND' | 'OR' | null = null): Condition {
  return { id: `c${++condCounter}`, field: '', operator: 'equals', value: '', connector };
}

export default function RuleBuilder({ rule, onSave, onCancel, onRunTest }: Props) {
  const isEdit = !!rule;
  const [name, setName] = useState(rule?.name || '');
  const [category, setCategory] = useState(rule?.category || CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [labels, setLabels] = useState<string[]>(rule?.labels || []);
  const [labelInput, setLabelInput] = useState('');
  const [score, setScore] = useState(String(rule?.score || 80));
  const [conditions, setConditions] = useState<Condition[]>(
    rule?.conditions?.length ? rule.conditions : [newCondition()]
  );
  const [actionType, setActionType] = useState(rule?.action?.type || 'add_score');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [advancedExpr, setAdvancedExpr] = useState(rule?.expression || '');

  const generatedExpr = generateExpression(conditions);

  useEffect(() => {
    if (!showAdvanced) setAdvancedExpr(generatedExpr);
  }, [conditions, showAdvanced]);

  function addCondition(connector: 'AND' | 'OR') {
    setConditions(prev => [...prev, newCondition(connector)]);
  }

  function removeCondition(id: string) {
    setConditions(prev => {
      const filtered = prev.filter(c => c.id !== id);
      // Fix first connector
      if (filtered.length > 0) filtered[0] = { ...filtered[0], connector: null };
      return filtered;
    });
  }

  function updateCondition(id: string, field: keyof Condition, value: string) {
    setConditions(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  }

  function addLabel() {
    if (labelInput.trim() && !labels.includes(labelInput.trim())) {
      setLabels(prev => [...prev, labelInput.trim()]);
      setLabelInput('');
    }
  }

  function handleSave() {
    const partial: Partial<Rule> = {
      id: rule?.id || `rule-new-${Date.now()}`,
      name, category, score: Number(score), labels,
      version: 1, conditions, action: { type: actionType, value: Number(score) },
      expression: showAdvanced ? advancedExpr : generatedExpr,
      modified: new Date().toLocaleDateString(),
      status: 'active',
    };
    onSave(partial);
  }

  const factsByGroup: Record<string, typeof FACTS> = {};
  FACTS.forEach(f => {
    if (!factsByGroup[f.group]) factsByGroup[f.group] = [];
    factsByGroup[f.group].push(f);
  });

  return (
    <div className="flex h-full overflow-hidden">
      {/* Main editor */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-jumio-border bg-white">
          <nav className="flex items-center gap-1 text-sm text-jumio-text-muted">
            <span className="hover:text-jumio-text cursor-pointer" onClick={onCancel}>Rulesets</span>
            <span>/</span>
            <span className="hover:text-jumio-text cursor-pointer" onClick={onCancel}>Jumio Default Ruleset</span>
            <span>/</span>
            <span className="text-jumio-text font-medium">{name || 'New Rule'}</span>
          </nav>
          <div className="flex items-center gap-2">
            <span className="text-xs text-jumio-text-muted">Merchant: <span className="font-medium">Vialto UAT</span></span>
            <button onClick={onCancel} className="btn-ghost">Cancel</button>
            <button onClick={() => onRunTest({ name, category, score: Number(score), conditions, expression: generatedExpr, labels, action: { type: actionType, value: Number(score) } })} className="btn-secondary">
              <PlayCircle size={14} />
              Test Rule
            </button>
            <button onClick={handleSave} className="btn-primary">
              <Save size={14} />
              Save
            </button>
          </div>
        </div>

        {/* Warning */}
        {showAdvanced && (
          <div className="mx-6 mt-4 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 flex items-start gap-2 text-sm text-amber-800">
            <span>⚠️</span>
            <span>If the expression written in the Advanced Editor is too complex or if the syntax is invalid, you will not be able to switch back to the default view.</span>
          </div>
        )}

        <div className="flex-1 overflow-auto px-6 py-4">
          {/* Version + Advanced toggle */}
          <div className="flex items-center justify-between mb-4">
            <div className="version-badge">VERSION 1</div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-jumio-text-muted font-medium">Advanced Editor</span>
              <button
                onClick={() => setShowAdvanced(v => !v)}
                className={`relative w-10 h-5 rounded-full transition-colors ${showAdvanced ? 'bg-jumio-green' : 'bg-gray-300'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${showAdvanced ? 'translate-x-5' : ''}`} />
              </button>
            </div>
          </div>

          {showAdvanced ? (
            /* Advanced Editor */
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-jumio-text-muted font-mono bg-gray-100 px-2 py-0.5 rounded">1</span>
              </div>
              <textarea
                className="w-full font-mono text-sm bg-gray-900 text-green-400 rounded-lg p-4 leading-relaxed min-h-[120px] focus:outline-none focus:ring-2 focus:ring-jumio-green"
                value={advancedExpr}
                onChange={e => setAdvancedExpr(e.target.value)}
                spellCheck={false}
              />
            </div>
          ) : (
            /* Visual Builder */
            <div className="space-y-3">
              {/* WHEN section */}
              <div className="card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 bg-jumio-blue-light text-jumio-blue rounded text-xs font-bold uppercase tracking-wide">WHEN</span>
                  <span className="text-xs text-jumio-text-muted">All conditions must match</span>
                </div>

                <div className="space-y-2">
                  {conditions.map((cond, idx) => {
                    const selectedFact = FACTS.find(f => f.id === cond.field);
                    const availableOps = cond.field
                      ? OPERATORS.filter(op => !selectedFact?.type || op.types.includes(selectedFact.type))
                      : OPERATORS;

                    return (
                      <div key={cond.id}>
                        {idx > 0 && (
                          <div className="flex items-center gap-2 my-2">
                            <div className="flex-1 h-px bg-jumio-border" />
                            <div className="flex gap-1">
                              {(['AND', 'OR'] as const).map(conn => (
                                <button
                                  key={conn}
                                  onClick={() => updateCondition(cond.id, 'connector', conn)}
                                  className={`px-2 py-0.5 text-xs font-bold rounded transition-colors ${cond.connector === conn ? 'bg-jumio-green text-white' : 'bg-gray-100 text-jumio-text-muted hover:bg-gray-200'}`}
                                >
                                  {conn}
                                </button>
                              ))}
                            </div>
                            <div className="flex-1 h-px bg-jumio-border" />
                          </div>
                        )}
                        <div className="rule-condition-row">
                          {/* Field selector */}
                          <div className="flex-1 min-w-0">
                            <label className="label">Field</label>
                            <select
                              value={cond.field}
                              onChange={e => updateCondition(cond.id, 'field', e.target.value)}
                              className="input text-xs"
                            >
                              <option value="">Select a field...</option>
                              {Object.entries(factsByGroup).map(([group, facts]) => (
                                <optgroup key={group} label={group}>
                                  {facts.map(f => (
                                    <option key={f.id} value={f.id}>{f.label}</option>
                                  ))}
                                </optgroup>
                              ))}
                            </select>
                          </div>

                          {/* Operator */}
                          <div className="w-44">
                            <label className="label">Operator</label>
                            <select
                              value={cond.operator}
                              onChange={e => updateCondition(cond.id, 'operator', e.target.value)}
                              className="input text-xs"
                            >
                              {availableOps.map(op => (
                                <option key={op.id} value={op.id}>{op.label}</option>
                              ))}
                            </select>
                          </div>

                          {/* Value */}
                          {!['not_null', 'is_null'].includes(cond.operator) && (
                            <div className="flex-1 min-w-0">
                              <label className="label">Value</label>
                              {selectedFact?.examples?.length ? (
                                <select
                                  value={cond.value}
                                  onChange={e => updateCondition(cond.id, 'value', e.target.value)}
                                  className="input text-xs"
                                >
                                  <option value="">Select or type...</option>
                                  {selectedFact.examples.map(ex => (
                                    <option key={ex} value={ex}>{ex}</option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  className="input text-xs"
                                  value={cond.value}
                                  onChange={e => updateCondition(cond.id, 'value', e.target.value)}
                                  placeholder="Enter value..."
                                />
                              )}
                            </div>
                          )}

                          {conditions.length > 1 && (
                            <button
                              onClick={() => removeCondition(cond.id)}
                              className="mt-4 p-1.5 text-jumio-text-light hover:text-jumio-red hover:bg-red-50 rounded transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-2 mt-3">
                  <button onClick={() => addCondition('AND')} className="btn-ghost text-xs flex items-center gap-1">
                    <Plus size={12} /> Add AND condition
                  </button>
                  <button onClick={() => addCondition('OR')} className="btn-ghost text-xs flex items-center gap-1">
                    <Plus size={12} /> Add OR condition
                  </button>
                </div>
              </div>

              {/* THEN section */}
              <div className="card p-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 bg-jumio-green-light text-jumio-green-dark rounded text-xs font-bold uppercase tracking-wide">THEN</span>
                </div>
                <div className="flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="label">Action</label>
                    <select
                      value={actionType}
                      onChange={e => setActionType(e.target.value)}
                      className="input text-sm"
                    >
                      {ACTIONS.map(a => (
                        <option key={a.id} value={a.id}>{a.label}</option>
                      ))}
                    </select>
                  </div>
                  {['add_score', 'set_score'].includes(actionType) && (
                    <div className="w-28">
                      <label className="label">Score</label>
                      <input type="number" className="input text-sm" value={score} onChange={e => setScore(e.target.value)} min="0" max="100" />
                    </div>
                  )}
                </div>
              </div>

              {/* Generated expression preview */}
              <div className="card p-4 bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-jumio-text-muted uppercase tracking-wide">Generated Expression</span>
                  <button onClick={() => setShowAdvanced(true)} className="btn-ghost text-xs flex items-center gap-1">
                    <Code size={11} /> Edit Advanced
                  </button>
                </div>
                <pre className="font-mono text-xs text-gray-600 whitespace-pre-wrap">{generatedExpr || '// Add conditions above to generate expression'}</pre>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right panel - metadata */}
      <div className="w-72 border-l border-jumio-border bg-white overflow-auto p-5 space-y-5">
        <div>
          <label className="label">Rule Name *</label>
          <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Enter rule name..." />
        </div>
        <div>
          <label className="label">Category *</label>
          <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input min-h-[80px] resize-none" value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe this rule..." />
        </div>
        <div>
          <label className="label">Labels</label>
          <div className="flex flex-wrap gap-1 mb-2">
            {labels.map(l => (
              <span key={l} className="badge badge-gray flex items-center gap-1">
                {l}
                <button onClick={() => setLabels(prev => prev.filter(x => x !== l))} className="hover:text-jumio-red">×</button>
              </span>
            ))}
          </div>
          <div className="flex gap-1">
            <input
              className="input text-xs flex-1"
              value={labelInput}
              onChange={e => setLabelInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addLabel()}
              placeholder="Add label..."
            />
            <button onClick={addLabel} className="btn-secondary text-xs px-2">Add</button>
          </div>
        </div>
        <div>
          <label className="label">Score</label>
          <input type="number" className="input" value={score} onChange={e => setScore(e.target.value)} min="0" max="100" />
          <p className="text-xs text-jumio-text-muted mt-1">Risk score contribution when rule triggers (0–100)</p>
        </div>
      </div>
    </div>
  );
}
