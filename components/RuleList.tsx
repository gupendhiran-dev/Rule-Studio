'use client';
import { useState } from 'react';
import { Plus, Download, Search, MoreVertical, ChevronDown, FlaskConical, RefreshCw, Edit, Copy, Trash2 } from 'lucide-react';
import { MOCK_RULESETS } from "@/lib/mock-data";
import { type Rule } from "@/lib/rule-engine";

type Props = {
  onEditRule: (rule: Rule) => void;
  onCreateRule: () => void;
  onTestRuleset: () => void;
  selectedRulesetId: string;
};

const LABEL_COLORS: Record<string, string> = {
  EXPIRED: 'badge-orange',
  USABILITY: 'badge-purple',
  underAge: 'badge-yellow',
  fraud: 'badge-red',
};

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 100 ? 'text-jumio-red' : score >= 80 ? 'text-jumio-orange' : 'text-jumio-yellow';
  return <span className={`font-semibold text-sm ${color}`}>{score}</span>;
}

export default function RuleList({ onEditRule, onCreateRule, onTestRuleset, selectedRulesetId }: Props) {
  const [search, setSearch] = useState('');
  const ruleset = MOCK_RULESETS[0];
  const filtered = ruleset.rules.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-jumio-border bg-white">
        <div className="flex items-center gap-3">
          <nav className="flex items-center gap-1 text-sm text-jumio-text-muted">
            <span className="hover:text-jumio-text cursor-pointer">Rulesets</span>
            <span>/</span>
            <span className="text-jumio-text font-medium">{ruleset.name}</span>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-jumio-text-muted">Merchant: <span className="font-medium text-jumio-text">{ruleset.merchant}</span></span>
          <button onClick={onTestRuleset} className="btn-secondary">
            <FlaskConical size={14} />
            Rules Testing
          </button>
          <button onClick={onCreateRule} className="btn-primary">
            <Plus size={14} />
            Create Rule
          </button>
        </div>
      </div>

      {/* Subheader */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-jumio-border bg-white">
        <div className="flex items-center gap-3">
          <div className="version-badge">
            <RefreshCw size={11} />
            VERSION {ruleset.version}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost text-xs flex items-center gap-1">
            <Download size={12} /> Download All
          </button>
          <div className="relative">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-jumio-text-light" />
            <input
              className="input pl-8 w-52 h-8 text-xs"
              placeholder="Search rules..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-jumio-border">
              <th className="text-left px-4 py-3 text-xs font-medium text-jumio-text-muted uppercase tracking-wide w-14">
                Row ID <ChevronDown size={10} className="inline" />
              </th>
              <th className="text-left px-4 py-3 text-xs font-medium text-jumio-text-muted uppercase tracking-wide">
                Name <ChevronDown size={10} className="inline" />
              </th>
              <th className="text-left px-4 py-3 text-xs font-medium text-jumio-text-muted uppercase tracking-wide">Version</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-jumio-text-muted uppercase tracking-wide">Expression</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-jumio-text-muted uppercase tracking-wide">Category</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-jumio-text-muted uppercase tracking-wide">Labels</th>
              <th className="text-left px-4 py-3 text-xs font-medium text-jumio-text-muted uppercase tracking-wide">
                Score <ChevronDown size={10} className="inline" />
              </th>
              <th className="text-left px-4 py-3 text-xs font-medium text-jumio-text-muted uppercase tracking-wide">
                Modified <ChevronDown size={10} className="inline" />
              </th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((rule, idx) => (
              <tr
                key={rule.id}
                className="border-b border-jumio-border hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => onEditRule(rule)}
              >
                <td className="px-4 py-3 text-jumio-text-muted text-xs">{idx + 1}</td>
                <td className="px-4 py-3 font-medium text-jumio-blue hover:underline">{rule.name}</td>
                <td className="px-4 py-3">
                  <div className="version-badge w-fit">
                    <RefreshCw size={10} />
                    VERSION {rule.version}
                  </div>
                </td>
                <td className="px-4 py-3 max-w-xs">
                  <span className="font-mono text-xs text-jumio-text-muted truncate block">{rule.expression.slice(0, 60)}...</span>
                </td>
                <td className="px-4 py-3 text-xs text-jumio-text-muted">{rule.category}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {rule.labels.map(l => (
                      <span key={l} className={`badge ${LABEL_COLORS[l] || 'badge-gray'}`}>{l}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3"><ScoreBadge score={rule.score} /></td>
                <td className="px-4 py-3 text-xs text-jumio-text-muted">{rule.modified}</td>
                <td className="px-4 py-3">
                  <button className="btn-ghost p-1" onClick={e => e.stopPropagation()}>
                    <MoreVertical size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
