/**
 * Business personas — each ships a starter category template tuned to
 * what an Indian SMB of that kind typically needs.
 *
 * Used by the onboarding wizard. Users can edit categories afterwards.
 */

export const PERSONAS = [
  {
    key: 'freelancer',
    label: 'Freelancer / Solopreneur',
    blurb: 'Solo creative, dev, designer, or writer billing clients project-by-project.',
    icon: 'wallet',
  },
  {
    key: 'services',
    label: 'Services business',
    blurb: 'Agency, studio, or services firm with retainers and projects.',
    icon: 'chart',
  },
  {
    key: 'consultant',
    label: 'Consultant / Advisor',
    blurb: 'Advisory, coaching, audits — billed by the hour or engagement.',
    icon: 'target',
  },
  {
    key: 'retail',
    label: 'Retail / Trading',
    blurb: 'Selling physical or online products with inventory and logistics.',
    icon: 'list',
  },
  {
    key: 'custom',
    label: 'Custom',
    blurb: 'Just the basic categories — I\'ll set up the rest myself.',
    icon: 'settings',
  },
];

const T = {
  freelancer: {
    income: ['Consulting', 'Project Fees', 'Retainer', 'Other Income'],
    expense: ['Software', 'Travel', 'Meals', 'Marketing', 'Office', 'Education', 'Health'],
  },
  services: {
    income: ['Service Revenue', 'Retainer', 'Project Fees', 'Other Income'],
    expense: ['Software', 'Subcontractors', 'Travel', 'Office', 'Marketing', 'Utilities', 'Salaries'],
  },
  consultant: {
    income: ['Consulting', 'Advisory', 'Workshops', 'Other Income'],
    expense: ['Travel', 'Meals', 'Software', 'Marketing', 'Books', 'Conferences', 'Office'],
  },
  retail: {
    income: ['Sales', 'Online Sales', 'Wholesale', 'Other Income'],
    expense: ['Inventory', 'Rent', 'Salaries', 'Utilities', 'Packaging', 'Logistics', 'Marketing'],
  },
  custom: {
    income: ['Sales', 'Consulting', 'Other Income'],
    expense: ['Software', 'Travel', 'Meals', 'Marketing', 'Office', 'Other Expense'],
  },
};

export function personaCategories(key) {
  return T[key] || T.custom;
}

export function personaLabel(key) {
  return PERSONAS.find((p) => p.key === key)?.label || 'Custom';
}
