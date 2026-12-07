export const INTERESTED_OPTIONS = [
  'BIM / Modelling',
  'Project Planning & control',
  'BOQ / Audit',
  'BD & Marketing',
  'Auto CAD',
  'other',
];

export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending Review' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'rejected', label: 'Rejected' },
];

export const SOURCE_OPTIONS = [
  { value: 'internal_data', label: 'Internal Data' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'email', label: 'Email' },
  { value: 'referral', label: 'Referral' },
  { value: 'job_portal', label: 'Job Portal' },
  { value: 'website', label: 'Official Website' },
  { value: 'other', label: 'Other' },
];

export const STATUS_BADGE_STYLES = {
  pending: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b', label: 'PENDING' },
  reviewed: { bg: 'rgba(56,189,248,0.12)', color: '#38bdf8', label: 'REVIEWED' },
  shortlisted: { bg: 'rgba(112,214,77,0.12)', color: '#70d64d', label: 'SHORTLISTED' },
  rejected: { bg: 'rgba(239,68,68,0.12)', color: '#ef4444', label: 'REJECTED' },
};

export const SOURCE_BADGE_STYLES = {
  internal_data: { bg: 'rgba(112,214,77,0.14)', color: '#70d64d', label: 'Internal Data' },
  website: { bg: 'rgba(56,189,248,0.12)', color: '#38bdf8', label: 'Website' },
  whatsapp: { bg: 'rgba(34,197,94,0.14)', color: '#4ade80', label: 'WhatsApp' },
  linkedin: { bg: 'rgba(59,130,246,0.14)', color: '#60a5fa', label: 'LinkedIn' },
  email: { bg: 'rgba(168,85,247,0.14)', color: '#c084fc', label: 'Email' },
  referral: { bg: 'rgba(245,158,11,0.14)', color: '#fbbf24', label: 'Referral' },
  job_portal: { bg: 'rgba(236,72,153,0.14)', color: '#f472b6', label: 'Job Portal' },
  other: { bg: 'rgba(148,163,184,0.14)', color: '#cbd5e1', label: 'Other' },
};

export function getSourceBadgeConfig(source, sourceDetails) {
  const key = (source || 'website').toLowerCase();
  const base = SOURCE_BADGE_STYLES[key] || SOURCE_BADGE_STYLES.other;
  return {
    ...base,
    displayLabel: key === 'other' && sourceDetails ? sourceDetails : base.label,
  };
}
