import { FACTS, OPERATORS } from './mock-data';

export type Condition = {
  id: string;
  field: string;
  operator: string;
  value: string;
  connector: 'AND' | 'OR' | null;
};

export type RuleAction = {
  type: string;
  value?: number | string;
};

export type Rule = {
  id: string;
  name: string;
  category: string;
  score: number;
  version: number;
  labels: string[];
  expression: string;
  conditions: Condition[];
  action: RuleAction;
  modified: string;
  status: string;
};

// Get a nested fact value from a facts object
function getFactValue(facts: Record<string, any>, fieldPath: string): any {
  const parts = fieldPath.split('.');
  let current = facts;
  for (const part of parts) {
    if (current == null) return undefined;
    current = current[part];
  }
  return current;
}

export type ConditionResult = {
  conditionId: string;
  field: string;
  operator: string;
  value: string;
  actualValue: any;
  passed: boolean;
  reason: string;
};

export type SimulationResult = {
  ruleId: string;
  ruleName: string;
  triggered: boolean;
  conditionResults: ConditionResult[];
  scoreContribution: number;
  explanation: string;
};

export function simulateRule(rule: Rule, facts: Record<string, any>): SimulationResult {
  const conditionResults: ConditionResult[] = [];
  let allPassed = true;

  for (const condition of rule.conditions) {
    const actualValue = getFactValue(facts, condition.field);
    let passed = false;
    let reason = '';

    switch (condition.operator) {
      case 'equals':
        passed = String(actualValue) === String(condition.value);
        reason = passed
          ? `"${actualValue}" equals "${condition.value}"`
          : `"${actualValue}" does not equal "${condition.value}"`;
        break;
      case 'not_equals':
        passed = String(actualValue) !== String(condition.value);
        reason = passed
          ? `"${actualValue}" does not equal "${condition.value}"`
          : `"${actualValue}" equals "${condition.value}" (should differ)`;
        break;
      case 'less_than':
        passed = Number(actualValue) < Number(condition.value);
        reason = passed
          ? `${actualValue} < ${condition.value}`
          : `${actualValue} is not less than ${condition.value}`;
        break;
      case 'less_than_eq':
        passed = Number(actualValue) <= Number(condition.value);
        reason = passed ? `${actualValue} <= ${condition.value}` : `${actualValue} > ${condition.value}`;
        break;
      case 'greater_than':
        passed = Number(actualValue) > Number(condition.value);
        reason = passed ? `${actualValue} > ${condition.value}` : `${actualValue} is not greater than ${condition.value}`;
        break;
      case 'greater_than_eq':
        passed = Number(actualValue) >= Number(condition.value);
        reason = passed ? `${actualValue} >= ${condition.value}` : `${actualValue} < ${condition.value}`;
        break;
      case 'not_null':
        passed = actualValue != null && actualValue !== '';
        reason = passed ? `Field has value: "${actualValue}"` : `Field is null or empty`;
        break;
      case 'is_null':
        passed = actualValue == null || actualValue === '';
        reason = passed ? `Field is null` : `Field has value: "${actualValue}"`;
        break;
      case 'contains':
        passed = String(actualValue).toLowerCase().includes(String(condition.value).toLowerCase());
        reason = passed
          ? `"${actualValue}" contains "${condition.value}"`
          : `"${actualValue}" does not contain "${condition.value}"`;
        break;
      case 'fuzzy_match': {
        // Simple fuzzy match simulation
        const sim = computeSimilarity(String(actualValue), String(condition.value));
        passed = sim >= 80;
        reason = `Similarity: ${sim}% (threshold: 80%) — ${passed ? 'PASSED' : 'FAILED'}`;
        break;
      }
      case 'in': {
        const values = condition.value.split(',').map(v => v.trim());
        passed = values.includes(String(actualValue));
        reason = passed ? `"${actualValue}" is in list` : `"${actualValue}" is not in [${values.join(', ')}]`;
        break;
      }
      default:
        passed = false;
        reason = 'Unknown operator';
    }

    conditionResults.push({
      conditionId: condition.id,
      field: condition.field,
      operator: condition.operator,
      value: condition.value,
      actualValue,
      passed,
      reason,
    });

    // Apply AND/OR logic
    if (condition.connector === 'OR') {
      // OR resets — if any previous was false, this OR can save it
      // simplified: check all at end
    } else {
      // AND or first condition
      if (!passed) allPassed = false;
    }
  }

  // Recompute with proper AND/OR
  allPassed = evaluateConditions(conditionResults, rule.conditions);

  const explanation = generateExplanation(rule, conditionResults, allPassed);

  return {
    ruleId: rule.id,
    ruleName: rule.name,
    triggered: allPassed,
    conditionResults,
    scoreContribution: allPassed ? rule.score : 0,
    explanation,
  };
}

function evaluateConditions(results: ConditionResult[], conditions: Condition[]): boolean {
  if (results.length === 0) return false;
  let current = results[0].passed;
  for (let i = 1; i < results.length; i++) {
    const connector = conditions[i].connector;
    if (connector === 'OR') {
      current = current || results[i].passed;
    } else {
      current = current && results[i].passed;
    }
  }
  return current;
}

function generateExplanation(rule: Rule, results: ConditionResult[], triggered: boolean): string {
  if (triggered) {
    return `Rule "${rule.name}" triggered. All ${results.length} condition(s) evaluated to true. Score +${rule.score} applied.`;
  }
  const failed = results.filter(r => !r.passed);
  if (failed.length === 0) return `Rule did not trigger.`;
  const f = failed[0];
  const factInfo = FACTS.find(fa => fa.id === f.field);
  return `Rule "${rule.name}" did NOT trigger. Condition failed: ${factInfo?.label || f.field} — ${f.reason}.`;
}

function computeSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const longer = a.length > b.length ? a : b;
  const shorter = a.length > b.length ? b : a;
  if (longer.length === 0) return 100;
  const editDist = editDistance(longer.toLowerCase(), shorter.toLowerCase());
  return Math.round(((longer.length - editDist) / longer.length) * 100);
}

function editDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1);
      }
    }
  }
  return matrix[b.length][a.length];
}

export function generateExpression(conditions: Condition[]): string {
  if (conditions.length === 0) return '';
  const factGroups = new Set(conditions.map(c => c.field.split('.')[0]));
  const bindings = Array.from(factGroups)
    .map(g => `($${g}: ${g} != null)`)
    .join(', ');

  const evalParts = conditions.map((c, i) => {
    const prefix = i === 0 ? '' : ` ${c.connector || 'AND'} `;
    const field = `$${c.field.replace(/\./g, '.')}`;
    switch (c.operator) {
      case 'equals': return `${prefix}${field} == "${c.value}"`;
      case 'not_equals': return `${prefix}${field} != "${c.value}"`;
      case 'less_than': return `${prefix}Integer.parseInt(${field}) < ${c.value}`;
      case 'less_than_eq': return `${prefix}Integer.parseInt(${field}) <= ${c.value}`;
      case 'greater_than': return `${prefix}Integer.parseInt(${field}) > ${c.value}`;
      case 'greater_than_eq': return `${prefix}Integer.parseInt(${field}) >= ${c.value}`;
      case 'not_null': return `${prefix}${field} != null`;
      case 'is_null': return `${prefix}${field} == null`;
      case 'contains': return `${prefix}${field}.contains("${c.value}")`;
      case 'fuzzy_match': return `${prefix}matchFuzzyTokenized(${field}, "${c.value}", 80) == false`;
      case 'in': return `${prefix}${field} in ["${c.value.split(',').map(v => v.trim()).join('","')}"]`;
      default: return `${prefix}${field} == "${c.value}"`;
    }
  });

  return `${bindings}\neval(\n  ${evalParts.join('\n  ')}\n)`;
}
