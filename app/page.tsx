'use client';
import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import RuleList from '@/components/RuleList';
import RuleBuilder from '@/components/RuleBuilder';
import RuleSimulator from '@/components/RuleSimulator';
import { type Rule } from "@/lib/rule-engine";

type View = 'list' | 'builder' | 'create';

export default function Home() {
  const [view, setView] = useState<View>('list');
  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [showSimulator, setShowSimulator] = useState(false);
  const [testingRule, setTestingRule] = useState<Partial<Rule> | null>(null);

  function handleEditRule(rule: Rule) {
    setEditingRule(rule);
    setView('builder');
  }

  function handleCreateRule() {
    setEditingRule(null);
    setView('create');
  }

  function handleSave(rule: Partial<Rule>) {
    // In production: call API. For demo, just go back.
    setView('list');
    setEditingRule(null);
  }

  function handleCancel() {
    setView('list');
    setEditingRule(null);
  }

  function handleTestRuleset() {
    setTestingRule(null);
    setShowSimulator(true);
  }

  function handleRunTest(rule: Partial<Rule>) {
    setTestingRule(rule);
    setShowSimulator(true);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-jumio-bg">
      <Sidebar />
      <main className="ml-14 flex-1 flex flex-col overflow-hidden">
        {(view === 'list') && (
          <RuleList
            onEditRule={handleEditRule}
            onCreateRule={handleCreateRule}
            onTestRuleset={handleTestRuleset}
            selectedRulesetId="rs-001"
          />
        )}
        {(view === 'builder' || view === 'create') && (
          <RuleBuilder
            rule={editingRule}
            onSave={handleSave}
            onCancel={handleCancel}
            onRunTest={handleRunTest}
          />
        )}
      </main>

      {showSimulator && (
        <RuleSimulator
          onClose={() => { setShowSimulator(false); setTestingRule(null); }}
          preSelectedRule={testingRule}
        />
      )}
    </div>
  );
}
