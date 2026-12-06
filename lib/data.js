import { query } from './db';
import { TYPE_VALUES, MODE_VALUES } from './constants';

// Dates are returned as plain strings so they are safe to pass to client components.
const OPP_COLS = `o.id, o.partner_id, o.type, o.title, o.organization, o.description, o.requirements,
  o.benefits, o.location, o.mode, to_char(o.deadline,'YYYY-MM-DD') AS deadline, o.apply_url,
  o.status, o.featured, to_char(o.created_at,'YYYY-MM-DD') AS created_date`;

const OPEN = `o.status='published' AND (o.deadline IS NULL OR o.deadline >= CURRENT_DATE)`;

export async function listOpportunities({ type, q, location, mode, page = 1, perPage = 12 } = {}) {
  const where = [OPEN];
  const params = [];
  if (type && TYPE_VALUES.includes(type)) { params.push(type); where.push(`o.type=$${params.length}`); }
  if (mode && MODE_VALUES.includes(mode)) { params.push(mode); where.push(`o.mode=$${params.length}`); }
  if (q) {
    params.push(`%${q}%`);
    const n = params.length;
    where.push(`(o.title ILIKE $${n} OR o.organization ILIKE $${n} OR o.description ILIKE $${n})`);
  }
  if (location) { params.push(`%${location}%`); where.push(`o.location ILIKE $${params.length}`); }
  const w = where.join(' AND ');

  const [{ n: total }] = await query(`SELECT COUNT(*)::int AS n FROM opportunities o WHERE ${w}`, params);
  const p2 = [...params, perPage, (Math.max(1, page) - 1) * perPage];
  const rows = await query(
    `SELECT ${OPP_COLS}, p.verified AS partner_verified
       FROM opportunities o LEFT JOIN partners p ON p.user_id = o.partner_id
      WHERE ${w}
      ORDER BY o.featured DESC, o.created_at DESC
      LIMIT $${p2.length - 1} OFFSET $${p2.length}`,
    p2
  );
  return { rows, total, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function typeCounts() {
  const rows = await query(`SELECT o.type, COUNT(*)::int AS n FROM opportunities o WHERE ${OPEN} GROUP BY o.type`);
  const out = {};
  for (const r of rows) out[r.type] = r.n;
  return out;
}

export async function getOpportunity(id) {
  if (!Number.isInteger(id)) return null;
  const rows = await query(
    `SELECT ${OPP_COLS}, p.org_name, p.website AS partner_website, p.verified AS partner_verified
       FROM opportunities o LEFT JOIN partners p ON p.user_id = o.partner_id WHERE o.id=$1`,
    [id]
  );
  return rows[0] || null;
}

export async function getPartner(userId) {
  const rows = await query(`SELECT user_id, org_name, website, description, verified FROM partners WHERE user_id=$1`, [userId]);
  return rows[0] || null;
}

export async function manageOpportunities(session) {
  const params = [];
  let w = '';
  if (session.role === 'partner') { params.push(session.id); w = 'WHERE o.partner_id=$1'; }
  return query(
    `SELECT ${OPP_COLS}, p.org_name,
            (SELECT COUNT(*)::int FROM applications a WHERE a.opportunity_id=o.id) AS applicants
       FROM opportunities o LEFT JOIN partners p ON p.user_id=o.partner_id
       ${w}
      ORDER BY (o.status='pending') DESC, o.created_at DESC`,
    params
  );
}

export async function getApplicants(opportunityId) {
  return query(
    `SELECT a.id, a.status, a.phone, a.cv_url, a.cover_note, to_char(a.created_at,'YYYY-MM-DD') AS applied,
            u.name, u.email
       FROM applications a JOIN users u ON u.id=a.user_id
      WHERE a.opportunity_id=$1 ORDER BY a.created_at DESC`,
    [opportunityId]
  );
}

export async function myApplications(userId) {
  return query(
    `SELECT a.id, a.status, to_char(a.created_at,'YYYY-MM-DD') AS applied,
            o.id AS opportunity_id, o.title, o.type, o.organization
       FROM applications a JOIN opportunities o ON o.id=a.opportunity_id
      WHERE a.user_id=$1 ORDER BY a.created_at DESC`,
    [userId]
  );
}

export async function myApplicationFor(userId, opportunityId) {
  const rows = await query(`SELECT id, status FROM applications WHERE user_id=$1 AND opportunity_id=$2`, [userId, opportunityId]);
  return rows[0] || null;
}

export async function listUsers() {
  return query(
    `SELECT u.id, u.name, u.email, u.role, to_char(u.created_at,'YYYY-MM-DD') AS joined,
            p.org_name, p.website, p.verified,
            (SELECT COUNT(*)::int FROM applications a WHERE a.user_id=u.id) AS applications
       FROM users u LEFT JOIN partners p ON p.user_id=u.id
      ORDER BY u.role, u.created_at DESC`
  );
}

export async function adminStats() {
  const [r] = await query(
    `SELECT (SELECT COUNT(*)::int FROM users WHERE role='seeker') AS seekers,
            (SELECT COUNT(*)::int FROM users WHERE role='partner') AS partners,
            (SELECT COUNT(*)::int FROM opportunities WHERE status='published') AS published,
            (SELECT COUNT(*)::int FROM opportunities WHERE status='pending') AS pending,
            (SELECT COUNT(*)::int FROM applications) AS applications`
  );
  return r;
}
