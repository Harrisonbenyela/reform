import { TYPE_VALUES, MODE_VALUES } from './constants';

export const clean = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
export const normalizeUrl = (v) => {
  const s = clean(v, 500);
  if (!s) return '';
  const withProto = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try { new URL(withProto); return withProto; } catch { return null; }
};

export function cleanOpportunity(b) {
  const type = clean(b.type, 20);
  const mode = clean(b.mode, 20) || 'onsite';
  const title = clean(b.title, 200);
  const organization = clean(b.organization, 200);
  const description = clean(b.description, 10000);
  if (!TYPE_VALUES.includes(type)) return { error: 'Choose a valid opportunity type.' };
  if (!MODE_VALUES.includes(mode)) return { error: 'Choose a valid mode.' };
  if (title.length < 4) return { error: 'Please enter a title.' };
  if (!organization) return { error: 'Please enter the organisation name.' };
  if (description.length < 20) return { error: 'Please add a description (at least a couple of sentences).' };
  const applyUrl = normalizeUrl(b.applyUrl);
  if (applyUrl === null) return { error: 'The external apply link is not a valid web address.' };
  const deadline = clean(b.deadline, 10);
  if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return { error: 'Deadline must be a valid date.' };
  return {
    data: {
      type, mode, title, organization, description,
      requirements: clean(b.requirements, 5000),
      benefits: clean(b.benefits, 2000),
      location: clean(b.location, 200),
      deadline: deadline || null,
      apply_url: applyUrl || null,
    },
  };
}
