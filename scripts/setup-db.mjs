// Creates tables, the first admin account, and (optionally) sample opportunities.
//   npm run db:setup           -> tables + admin
//   npm run db:sample          -> same + 4 clearly-labelled sample opportunities
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'node:fs';

const { DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
if (!DATABASE_URL) { console.error('DATABASE_URL is missing. Add it to .env.local'); process.exit(1); }

const client = new pg.Client({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false } });
await client.connect();

await client.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
console.log('Tables ready.');

if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await client.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'admin')
     ON CONFLICT (email) DO UPDATE SET role='admin', password_hash=EXCLUDED.password_hash`,
    [ADMIN_NAME || 'REFOPPS Admin', ADMIN_EMAIL.toLowerCase(), hash]
  );
  console.log('Admin account ready:', ADMIN_EMAIL.toLowerCase());
} else {
  console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set - no admin created.');
}

if (process.argv.includes('--sample')) {
  const samples = [
    ['scholarship', '[Sample] Undergraduate Merit Scholarship', 'Sample Foundation', 'A sample scholarship listing so you can see how the page looks. Delete it from the admin dashboard when you add real opportunities.', 'Open to final-year secondary school students.', 'Full tuition for 4 years', 'Bamenda, Cameroon', 'onsite'],
    ['bootcamp', '[Sample] Web Development Bootcamp', 'Sample Academy', 'A sample 12-week bootcamp listing covering HTML, CSS, JavaScript and databases.', 'Basic computer literacy.', 'Certificate on completion', 'Online', 'remote'],
    ['internship', '[Sample] Marketing Internship', 'Sample Company', 'A sample 3-month internship listing for students and recent graduates.', 'Currently enrolled or recently graduated.', 'Monthly stipend', 'Yaounde, Cameroon', 'hybrid'],
    ['job', '[Sample] Junior Accountant', 'Sample Enterprises', 'A sample full-time job listing.', 'Diploma in accounting or related field.', 'Competitive salary', 'Douala, Cameroon', 'onsite'],
  ];
  for (const [type, title, org, desc, req, ben, loc, mode] of samples) {
    await client.query(
      `INSERT INTO opportunities (type,title,organization,description,requirements,benefits,location,mode,status,deadline)
       SELECT $1,$2,$3,$4,$5,$6,$7,$8,'published', CURRENT_DATE + 60
       WHERE NOT EXISTS (SELECT 1 FROM opportunities WHERE title=$2)`,
      [type, title, org, desc, req, ben, loc, mode]
    );
  }
  console.log('Sample opportunities added.');
}

await client.end();
console.log('Done.');
