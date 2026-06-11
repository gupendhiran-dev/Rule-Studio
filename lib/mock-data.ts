import type { Rule, Condition } from './rule-engine';
// ============================================================
// JUMIO RULE STUDIO - MOCK DATA
// ============================================================

export const WORKFLOWS = [
  { id: 'wf-10020', name: 'Standalone ID Verification', key: 10020 },
  { id: 'wf-10021', name: 'ID + Selfie Verification', key: 10021 },
  { id: 'wf-10022', name: 'Address Verification', key: 10022 },
  { id: 'wf-10023', name: 'Document Verification', key: 10023 },
];

export const FACTS = [
  // Extraction facts
  { id: 'extraction.issuingCountry', label: 'Issuing Country', group: 'Extraction', type: 'string', examples: ['DEU', 'USA', 'GBR', 'IND', 'COL'] },
  { id: 'extraction.subType', label: 'Document Sub Type', group: 'Extraction', type: 'string', examples: ['PASSPORT', 'DRIVING_LICENSE', 'NATIONAL_ID', 'REGULAR_DRIVING_LICENSE'] },
  { id: 'extraction.currentAge', label: 'Current Age', group: 'Extraction', type: 'number', examples: ['17', '21', '35', '65'] },
  { id: 'extraction.firstName', label: 'First Name', group: 'Extraction', type: 'string', examples: [] },
  { id: 'extraction.lastName', label: 'Last Name', group: 'Extraction', type: 'string', examples: [] },
  { id: 'extraction.dateOfBirth', label: 'Date of Birth', group: 'Extraction', type: 'string', examples: [] },
  { id: 'extraction.expiryDate', label: 'Expiry Date', group: 'Extraction', type: 'string', examples: [] },
  { id: 'extraction.address.line1', label: 'Address Line 1', group: 'Extraction', type: 'string', examples: ['123 Main St', 'PO BOX 47'] },
  { id: 'extraction.address.formattedAddress', label: 'Formatted Address', group: 'Extraction', type: 'string', examples: [] },
  { id: 'extraction.address.postalCode', label: 'Postal Code', group: 'Extraction', type: 'string', examples: [] },
  { id: 'extraction.address.country', label: 'Address Country', group: 'Extraction', type: 'string', examples: [] },
  // Classification
  { id: 'classification.internalIdSubType', label: 'Internal ID SubType', group: 'Classification', type: 'string', examples: [] },
  { id: 'classification.countryCode', label: 'Country Code', group: 'Classification', type: 'string', examples: [] },
  // Address Validation
  { id: 'addressValidation.decisionType', label: 'Address Decision Type', group: 'Address Validation', type: 'string', examples: ['PASSED', 'REJECTED', 'NOT_EXECUTED', 'WARNING', 'UNSUPPORTED_COUNTRY'] },
  { id: 'addressValidation.decisionLabel', label: 'Address Decision Label', group: 'Address Validation', type: 'string', examples: ['PASSED', 'REJECTED'] },
  // Authentication
  { id: 'authentication.decisionType', label: 'Auth Decision Type', group: 'Authentication', type: 'string', examples: ['PASSED', 'REJECTED', 'NOT_EXECUTED'] },
  // Data Checks
  { id: 'dataChecks.decisionType', label: 'Data Checks Decision', group: 'Data Checks', type: 'string', examples: ['PASSED', 'FAILED', 'WARNING'] },
  // Usability
  { id: 'usabilityList.usabilityStatus', label: 'Usability Status', group: 'Usability', type: 'string', examples: ['NOT_EXECUTED', 'PASSED', 'REJECTED'] },
  // Document
  { id: 'document.status', label: 'Document Status', group: 'Document', type: 'string', examples: ['APPROVED_VERIFIED', 'DENIED_FRAUD', 'ERROR_NOT_READABLE_ID'] },
  { id: 'document.type', label: 'Document Type', group: 'Document', type: 'string', examples: ['PASSPORT', 'DRIVING_LICENSE', 'ID_CARD', 'VISA'] },
];

export const OPERATORS = [
  { id: 'equals', label: 'equals', symbol: '==', types: ['string', 'number'] },
  { id: 'not_equals', label: 'not equals', symbol: '!=', types: ['string', 'number'] },
  { id: 'less_than', label: 'less than', symbol: '<', types: ['number'] },
  { id: 'less_than_eq', label: 'less than or equal', symbol: '<=', types: ['number'] },
  { id: 'greater_than', label: 'greater than', symbol: '>', types: ['number'] },
  { id: 'greater_than_eq', label: 'greater than or equal', symbol: '>=', types: ['number'] },
  { id: 'contains', label: 'contains', symbol: 'contains', types: ['string'] },
  { id: 'fuzzy_match', label: 'fuzzy matches (80%)', symbol: 'matchFuzzy', types: ['string'] },
  { id: 'in', label: 'is one of', symbol: 'in', types: ['string'] },
  { id: 'not_null', label: 'is not null', symbol: '!= null', types: ['string', 'number'] },
  { id: 'is_null', label: 'is null', symbol: '== null', types: ['string', 'number'] },
];

export const ACTIONS = [
  { id: 'reject', label: 'Reject Transaction', description: 'Marks the transaction as rejected' },
  { id: 'add_score', label: 'Add to Risk Score', description: 'Increases the risk score by specified amount' },
  { id: 'set_score', label: 'Set Risk Score', description: 'Sets the risk score to specified value' },
  { id: 'flag_review', label: 'Flag for Review', description: 'Sends transaction to manual review queue' },
  { id: 'add_label', label: 'Add Label', description: 'Attaches a label to the transaction' },
  { id: 'custom_decision', label: 'Custom Decision Override', description: 'Overrides the workflow decision' },
];

export const CATEGORIES = [
  'ID Data Extraction',
  'ID Verification',
  'Address Validation',
  'Fraud Detection',
  'Age Verification',
  'Document Classification',
  'Watchlist Screening',
];

// ============================================================
// MOCK RULESETS
// ============================================================

export const MOCK_RULESETS: Array<{ id: string; name: string; version: number; merchant: string; rules: Rule[] }> = [
  {
    id: 'rs-001',
    name: 'Jumio Default Ruleset',
    version: 16,
    merchant: 'Vialto UAT',
    rules: [
      {
        id: 'rule-001',
        name: 'DOCUMENT - Fuzzy Name MISMATCH',
        category: 'ID Data Extraction',
        score: 50,
        version: 1,
        labels: [],
        expression: '($extraction: extraction != null) eval($extraction.firstName != null && matchFuzzyTokenized($extraction.firstName, $nameCheck.firstName, 80) == false)',
        conditions: [
          { id: 'c1', field: 'extraction.firstName', operator: 'not_null', value: '', connector: null },
          { id: 'c2', field: 'extraction.firstName', operator: 'fuzzy_match', value: 'nameCheck.firstName', connector: 'AND' },
        ],
        action: { type: 'add_score', value: 50 },
        modified: '6/4/26, 3:54 PM',
        status: 'active',
      },
      {
        id: 'rule-002',
        name: 'Extraction POA - Older than 3 months',
        category: 'Address Validation',
        score: 100,
        version: 1,
        labels: [],
        expression: '($extraction: extraction != null) eval($extraction.issuedDate != null && daysBetween($extraction.issuedDate, now()) > 90)',
        conditions: [
          { id: 'c1', field: 'extraction.expiryDate', operator: 'not_null', value: '', connector: null },
        ],
        action: { type: 'add_score', value: 100 },
        modified: '6/4/26, 3:51 PM',
        status: 'active',
      },
      {
        id: 'rule-003',
        name: 'Address Validation - REJECTED',
        category: 'Address Validation',
        score: 100,
        version: 1,
        labels: [],
        expression: '($addressValidation: addressValidation != null) eval($addressValidation.decisionType == "REJECTED")',
        conditions: [
          { id: 'c1', field: 'addressValidation.decisionType', operator: 'equals', value: 'REJECTED', connector: null },
        ],
        action: { type: 'add_score', value: 100 },
        modified: '4/30/26, 12:13 PM',
        status: 'active',
      },
      {
        id: 'rule-004',
        name: 'Address Validation - NOT EXECUTED',
        category: 'Address Validation',
        score: 100,
        version: 1,
        labels: [],
        expression: '($addressValidation: addressValidation != null) eval($addressValidation.decisionType == "NOT_EXECUTED")',
        conditions: [
          { id: 'c1', field: 'addressValidation.decisionType', operator: 'equals', value: 'NOT_EXECUTED', connector: null },
        ],
        action: { type: 'add_score', value: 100 },
        modified: '4/27/26, 5:50 PM',
        status: 'active',
      },
      {
        id: 'rule-005',
        name: 'DOCUMENT Not Supported',
        category: 'ID Verification',
        score: 80,
        version: 1,
        labels: [],
        expression: '($document: document != null) eval($document.status == "ERROR_NOT_READABLE_ID")',
        conditions: [
          { id: 'c1', field: 'document.status', operator: 'equals', value: 'ERROR_NOT_READABLE_ID', connector: null },
        ],
        action: { type: 'add_score', value: 80 },
        modified: '4/8/26, 3:49 PM',
        status: 'active',
      },
      {
        id: 'rule-006',
        name: 'Address Validation - UNSUPPORTED COUNTRY',
        category: 'Address Validation',
        score: 80,
        version: 1,
        labels: [],
        expression: '($addressValidation: addressValidation != null) eval($addressValidation.decisionType == "UNSUPPORTED_COUNTRY")',
        conditions: [
          { id: 'c1', field: 'addressValidation.decisionType', operator: 'equals', value: 'UNSUPPORTED_COUNTRY', connector: null },
        ],
        action: { type: 'add_score', value: 80 },
        modified: '4/8/26, 3:48 PM',
        status: 'active',
      },
      {
        id: 'rule-007',
        name: 'Address Validation - WARNING',
        category: 'Address Validation',
        score: 50,
        version: 1,
        labels: [],
        expression: '($addressValidation: addressValidation != null) eval($addressValidation.decisionType == "WARNING")',
        conditions: [
          { id: 'c1', field: 'addressValidation.decisionType', operator: 'equals', value: 'WARNING', connector: null },
        ],
        action: { type: 'add_score', value: 50 },
        modified: '4/8/26, 3:47 PM',
        status: 'active',
      },
      {
        id: 'rule-008',
        name: 'ID - Tokenized Name MISMATCH',
        category: 'ID Data Extraction',
        score: 50,
        version: 1,
        labels: [],
        expression: '($extraction: extraction != null) eval(matchFuzzyTokenized($extraction.lastName, $nameCheck.lastName, 80) == false)',
        conditions: [
          { id: 'c1', field: 'extraction.lastName', operator: 'fuzzy_match', value: 'nameCheck.lastName', connector: null },
        ],
        action: { type: 'add_score', value: 50 },
        modified: '3/4/26, 6:19 PM',
        status: 'active',
      },
      {
        id: 'rule-009',
        name: 'SELFIE Usability REJECTED',
        category: 'ID Verification',
        score: 100,
        version: 1,
        labels: ['USABILITY'],
        expression: '($usabilityList: usabilityList != null) eval($usabilityList.usabilityStatus == "REJECTED")',
        conditions: [
          { id: 'c1', field: 'usabilityList.usabilityStatus', operator: 'equals', value: 'REJECTED', connector: null },
        ],
        action: { type: 'add_score', value: 100 },
        modified: '2/23/26, 6:32 PM',
        status: 'active',
      },
      {
        id: 'rule-010',
        name: 'Authentication Rejected',
        category: 'ID Verification',
        score: 100,
        version: 1,
        labels: [],
        expression: '($authentication: authentication != null) eval($authentication.decisionType == "REJECTED")',
        conditions: [
          { id: 'c1', field: 'authentication.decisionType', operator: 'equals', value: 'REJECTED', connector: null },
        ],
        action: { type: 'add_score', value: 100 },
        modified: '2/23/26, 6:32 PM',
        status: 'active',
      },
      {
        id: 'rule-011',
        name: 'Screening - was not executed',
        category: 'Watchlist Screening',
        score: 100,
        version: 1,
        labels: [],
        expression: '($screening: screening != null) eval($screening.decisionType == "NOT_EXECUTED")',
        conditions: [
          { id: 'c1', field: 'document.status', operator: 'equals', value: 'NOT_EXECUTED', connector: null },
        ],
        action: { type: 'add_score', value: 100 },
        modified: '2/23/26, 6:32 PM',
        status: 'active',
      },
      {
        id: 'rule-012',
        name: 'ID expired',
        category: 'ID Data Extraction',
        score: 80,
        version: 1,
        labels: ['EXPIRED'],
        expression: '($extraction: extraction != null) eval($extraction.expiryDate != null && isExpired($extraction.expiryDate) == true)',
        conditions: [
          { id: 'c1', field: 'extraction.expiryDate', operator: 'not_null', value: '', connector: null },
        ],
        action: { type: 'add_score', value: 80 },
        modified: '2/23/26, 6:32 PM',
        status: 'active',
      },
      {
        id: 'rule-013',
        name: 'ID Usability NOT EXECUTED',
        category: 'ID Verification',
        score: 100,
        version: 1,
        labels: ['USABILITY'],
        expression: '($usabilityList: usabilityList != null) eval($usabilityList.usabilityStatus == "NOT_EXECUTED")',
        conditions: [
          { id: 'c1', field: 'usabilityList.usabilityStatus', operator: 'equals', value: 'NOT_EXECUTED', connector: null },
        ],
        action: { type: 'add_score', value: 100 },
        modified: '2/23/26, 6:32 PM',
        status: 'active',
      },
      {
        id: 'rule-014',
        name: 'Not yet 18 years old',
        category: 'ID Data Extraction',
        score: 80,
        version: 1,
        labels: ['underAge'],
        expression: '(($extraction: extraction != null), extraction.currentAge != null, (Integer.parseInt(extraction.currentAge) < 18))',
        conditions: [
          { id: 'c1', field: 'extraction.currentAge', operator: 'not_null', value: '', connector: null },
          { id: 'c2', field: 'extraction.currentAge', operator: 'less_than', value: '18', connector: 'AND' },
        ],
        action: { type: 'add_score', value: 80 },
        modified: '2/23/26, 6:32 PM',
        status: 'active',
      },
    ],
  },
];

// ============================================================
// MOCK TRANSACTIONS
// ============================================================

export const MOCK_TRANSACTIONS: Record<string, MockTransaction> = {
  'adce849a-0575-4d72-89c0-28a44b94636c': {
    id: 'adce849a-0575-4d72-89c0-28a44b94636c',
    accountId: '99c12cf8-d5e3-4f39-b251-d4d7886e4837',
    customerRef: 'compressing',
    userReference: 'invoice',
    reportingCriteria: 'Soap',
    workflowKey: 10020,
    initiated: '03/06/2026 13:02',
    completed: '03/06/2026 13:02',
    finalScore: 50,
    rulesTriggered: 0,
    outcome: 'WARNING',
    facts: {
      addressValidation: { decisionType: 'PASSED', decisionLabel: 'PASSED' },
      authentication: { decisionType: 'PASSED' },
      dataChecks: { decisionType: 'PASSED' },
      extraction: {
        issuingCountry: 'COL',
        subType: 'ID_CARD',
        firstName: 'MARIA',
        lastName: 'GARCIA',
        currentAge: '32',
        dateOfBirth: '1993-03-15',
        expiryDate: '2027-03-15',
        address: {
          line1: 'CALLE 123 BOGOTA',
          formattedAddress: 'CALLE 123 BOGOTA, COLOMBIA',
          country: 'COL',
          postalCode: '110111',
        },
      },
      document: { status: 'APPROVED_VERIFIED', type: 'ID_CARD' },
      usabilityList: { usabilityStatus: 'PASSED' },
    },
    credentialStatus: 'WARNING',
    credentialDetails: 'ALERT',
    issuingCountry: 'Colombia',
    documentType: 'ID Card',
    nameMatch: 'Not Match',
    nationalIdMatch: 'Match',
    statusCode: '0',
    statusDescription: 'Valid/Active',
  },
  'd87c809b-15d6-40fa-8d3f-3c88f22e55cd': {
    id: 'd87c809b-15d6-40fa-8d3f-3c88f22e55cd',
    accountId: 'acc-001-test',
    customerRef: 'test-user-001',
    userReference: 'reg-flow',
    reportingCriteria: 'Standard',
    workflowKey: 10020,
    initiated: '06/11/2026 09:15',
    completed: '06/11/2026 09:16',
    finalScore: 0,
    rulesTriggered: 0,
    outcome: 'PASSED',
    facts: {
      addressValidation: { decisionType: 'PASSED', decisionLabel: 'PASSED' },
      authentication: { decisionType: 'PASSED' },
      dataChecks: { decisionType: 'PASSED' },
      extraction: {
        issuingCountry: 'DEU',
        subType: 'PASSPORT',
        firstName: 'HANS',
        lastName: 'MUELLER',
        currentAge: '34',
        dateOfBirth: '1992-01-20',
        expiryDate: '2030-01-20',
        address: {
          line1: 'BERLINER STR 45',
          formattedAddress: 'BERLINER STR 45, BERLIN, GERMANY',
          country: 'DEU',
          postalCode: '10115',
        },
      },
      document: { status: 'APPROVED_VERIFIED', type: 'PASSPORT' },
      usabilityList: { usabilityStatus: 'PASSED' },
    },
    credentialStatus: 'PASSED',
    credentialDetails: 'VERIFIED',
    issuingCountry: 'Germany',
    documentType: 'Passport',
    nameMatch: 'Match',
    nationalIdMatch: 'Match',
    statusCode: '0',
    statusDescription: 'Valid/Active',
  },
  'b3a91c40-2e7f-44a1-b8c5-f6e8d2194821': {
    id: 'b3a91c40-2e7f-44a1-b8c5-f6e8d2194821',
    accountId: 'acc-002-test',
    customerRef: 'po-box-test',
    userReference: 'kyc-check',
    reportingCriteria: 'KYC',
    workflowKey: 10020,
    initiated: '06/10/2026 14:30',
    completed: '06/10/2026 14:31',
    finalScore: 100,
    rulesTriggered: 1,
    outcome: 'REJECTED',
    facts: {
      addressValidation: { decisionType: 'REJECTED', decisionLabel: 'REJECTED' },
      authentication: { decisionType: 'PASSED' },
      dataChecks: { decisionType: 'PASSED' },
      extraction: {
        issuingCountry: 'USA',
        subType: 'DRIVING_LICENSE',
        firstName: 'JOHN',
        lastName: 'DOE',
        currentAge: '16',
        dateOfBirth: '2009-06-15',
        expiryDate: '2026-06-15',
        address: {
          line1: 'PO BOX 47',
          formattedAddress: 'PO BOX 47, NEW YORK, USA',
          country: 'USA',
          postalCode: '10001',
        },
      },
      document: { status: 'APPROVED_VERIFIED', type: 'DRIVING_LICENSE' },
      usabilityList: { usabilityStatus: 'PASSED' },
    },
    credentialStatus: 'REJECTED',
    credentialDetails: 'REJECTED',
    issuingCountry: 'United States',
    documentType: 'Driving License',
    nameMatch: 'Match',
    nationalIdMatch: 'Match',
    statusCode: '1',
    statusDescription: 'Rejected',
  },
  'c7f2a831-9b4e-4d62-a1f0-8e3c5b7d9012': {
    id: 'c7f2a831-9b4e-4d62-a1f0-8e3c5b7d9012',
    accountId: 'acc-003-test',
    customerRef: 'under18-test',
    userReference: 'age-verify',
    reportingCriteria: 'AgeCheck',
    workflowKey: 10020,
    initiated: '06/09/2026 11:00',
    completed: '06/09/2026 11:01',
    finalScore: 80,
    rulesTriggered: 1,
    outcome: 'WARNING',
    facts: {
      addressValidation: { decisionType: 'PASSED', decisionLabel: 'PASSED' },
      authentication: { decisionType: 'PASSED' },
      dataChecks: { decisionType: 'PASSED' },
      extraction: {
        issuingCountry: 'GBR',
        subType: 'PASSPORT',
        firstName: 'EMMA',
        lastName: 'WILSON',
        currentAge: '15',
        dateOfBirth: '2011-03-22',
        expiryDate: '2028-03-22',
        address: {
          line1: '10 DOWNING ST',
          formattedAddress: '10 DOWNING ST, LONDON, UK',
          country: 'GBR',
          postalCode: 'SW1A 2AA',
        },
      },
      document: { status: 'APPROVED_VERIFIED', type: 'PASSPORT' },
      usabilityList: { usabilityStatus: 'PASSED' },
    },
    credentialStatus: 'PASSED',
    credentialDetails: 'VERIFIED',
    issuingCountry: 'United Kingdom',
    documentType: 'Passport',
    nameMatch: 'Match',
    nationalIdMatch: 'Match',
    statusCode: '0',
    statusDescription: 'Valid/Active',
  },
};

export type MockTransaction = {
  id: string;
  accountId: string;
  customerRef: string;
  userReference: string;
  reportingCriteria: string;
  workflowKey: number;
  initiated: string;
  completed: string;
  finalScore: number;
  rulesTriggered: number;
  outcome: string;
  facts: Record<string, any>;
  credentialStatus: string;
  credentialDetails: string;
  issuingCountry: string;
  documentType: string;
  nameMatch: string;
  nationalIdMatch: string;
  statusCode: string;
  statusDescription: string;
};
