export const TYPES = [
  { value: 'scholarship', label: 'Scholarships', single: 'Scholarship', icon: '🎓' },
  { value: 'bootcamp', label: 'Boot camps', single: 'Boot camp', icon: '💻' },
  { value: 'internship', label: 'Internships', single: 'Internship', icon: '📋' },
  { value: 'job', label: 'Jobs', single: 'Job', icon: '💼' },
];
export const TYPE_VALUES = TYPES.map((t) => t.value);
export const typeInfo = (v) => TYPES.find((t) => t.value === v) || TYPES[0];

export const MODES = [
  { value: 'onsite', label: 'On-site' },
  { value: 'remote', label: 'Remote / Online' },
  { value: 'hybrid', label: 'Hybrid' },
];
export const MODE_VALUES = MODES.map((m) => m.value);
export const modeLabel = (v) => (MODES.find((m) => m.value === v) || MODES[0]).label;

export const APP_STATUSES = ['submitted', 'reviewing', 'shortlisted', 'accepted', 'rejected'];
export const OPP_STATUSES = ['pending', 'published', 'closed', 'rejected'];

export const SITE_NAME = 'REFOPPS';
export const TAGLINE = 'Your gateway into opportunities around and beyond.';
