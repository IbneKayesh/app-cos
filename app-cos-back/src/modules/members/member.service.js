'use strict';

const db = require('../../config/db');
const audit = require('../audit/audit.service');
const { nextNumber } = require('../numbering/number-sequence.service');
const { conflict, notFound, unprocessable } = require('../../utils/errors');

const MEMBER_STATUSES = ['active', 'inactive', 'suspended', 'deceased'];
const SHARE_TYPES = ['purchase', 'transfer', 'refund'];

const SEARCHABLE = `(m.member_no ILIKE $2 OR m.name_en ILIKE $2 OR m.name_bn ILIKE $2
                    OR m.phone ILIKE $2 OR m.nid_number ILIKE $2)`;

async function list({ societyId, search = null, branchId = null, status = null, page = 1, pageSize = 20 }) {
  const term = search ? `%${search}%` : null;
  const offset = (page - 1) * pageSize;

  const { rows } = await db.query(
    `SELECT m.id, m.member_no, m.name_en, m.name_bn, m.phone, m.nid_number, m.status,
            m.joining_date, m.share_count, b.branch_code, b.name_en AS branch_name
       FROM members m
       JOIN branches b ON b.id = m.branch_id
      WHERE m.society_id = $1
        AND ($2::text IS NULL OR ${SEARCHABLE})
        AND ($3::uuid IS NULL OR m.branch_id = $3)
        AND ($4::text IS NULL OR m.status = $4)
      ORDER BY m.member_no
      LIMIT $5 OFFSET $6`,
    [societyId, term, branchId, status, pageSize, offset]
  );

  const { rows: countRows } = await db.query(
    `SELECT count(*)::int AS total FROM members m
      WHERE m.society_id = $1
        AND ($2::text IS NULL OR ${SEARCHABLE})
        AND ($3::uuid IS NULL OR m.branch_id = $3)
        AND ($4::text IS NULL OR m.status = $4)`,
    [societyId, term, branchId, status]
  );

  return { rows, total: countRows[0].total, page, pageSize };
}

async function get({ societyId, memberId }) {
  const { rows } = await db.query(
    `SELECT m.*, b.branch_code, b.name_en AS branch_name
       FROM members m JOIN branches b ON b.id = m.branch_id
      WHERE m.id = $1 AND m.society_id = $2`,
    [memberId, societyId]
  );
  const member = rows[0];
  if (!member) throw notFound('Member not found');

  const [nominees, documents, shares, history, accounts] = await Promise.all([
    db.query(`SELECT * FROM member_nominees WHERE member_id = $1 AND society_id = $2 ORDER BY name_en`, [memberId, societyId]),
    db.query(`SELECT * FROM member_documents WHERE member_id = $1 AND society_id = $2 ORDER BY uploaded_at DESC`, [memberId, societyId]),
    db.query(`SELECT * FROM member_shares WHERE member_id = $1 AND society_id = $2 ORDER BY transaction_date DESC`, [memberId, societyId]),
    db.query(`SELECT * FROM member_status_history WHERE member_id = $1 AND society_id = $2 ORDER BY changed_at DESC`, [memberId, societyId]),
    db.query(
      `SELECT a.id, a.account_no, a.account_name, a.status, a.opening_date, p.name_en AS product_name,
              p.product_category, s.opening_deposit, COALESCE(b.balance, 0) AS balance
         FROM member_accounts a
         JOIN product_types p ON p.id = a.product_type_id
         LEFT JOIN savings_accounts s ON s.member_account_id = a.id
         LEFT JOIN member_account_balances b ON b.member_account_id = a.id
        WHERE a.member_id = $1 AND a.society_id = $2
        ORDER BY a.opening_date DESC`,
      [memberId, societyId]
    ),
  ]);

  return {
    ...member,
    nominees: nominees.rows,
    documents: documents.rows,
    shares: shares.rows,
    statusHistory: history.rows,
    accounts: accounts.rows,
  };
}

async function create(client, ctx, input) {
  const memberNo = await nextNumber(client, { societyId: ctx.societyId, documentType: 'MEMBER' });

  const { rows } = await client.query(
    `INSERT INTO members (society_id, branch_id, member_no, name_en, name_bn, father_name, mother_name,
       spouse_name, gender, date_of_birth, nid_number, birth_certificate_no, phone, email, occupation,
       present_address, permanent_address, photo_path, joining_date, share_count, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
     RETURNING *`,
    [
      ctx.societyId,
      input.branchId || ctx.branchId,
      memberNo,
      input.nameEn,
      input.nameBn || input.nameEn, // 0.6: never leave the sibling empty
      input.fatherName || '',
      input.motherName || '',
      input.spouseName || '',
      input.gender,
      input.dateOfBirth,
      input.nidNumber,
      input.birthCertificateNo || '',
      input.phone,
      input.email || '',
      input.occupation || '',
      input.presentAddress || '',
      input.permanentAddress || input.presentAddress || '',
      input.photoPath || '',
      input.joiningDate || new Date().toISOString().slice(0, 10),
      input.shareCount || 0,
      'active',
    ]
  );

  const member = rows[0];

  await client.query(
    `INSERT INTO member_status_history (society_id, member_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,'none','active','Member created',$3,now())`,
    [ctx.societyId, member.id, ctx.userId]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId: member.branch_id,
    userId: ctx.userId,
    action: 'member.created',
    module: 'members',
    tableName: 'members',
    recordId: member.id,
    newValues: { member_no: member.member_no, name_en: member.name_en, status: member.status },
    ip: ctx.ip,
  });

  return member;
}

async function update(client, ctx, memberId, input) {
  const { rows: existingRows } = await client.query(
    'SELECT * FROM members WHERE id = $1 AND society_id = $2 FOR UPDATE',
    [memberId, ctx.societyId]
  );
  const existing = existingRows[0];
  if (!existing) throw notFound('Member not found');

  const merged = {
    name_en: input.nameEn ?? existing.name_en,
    name_bn: input.nameBn ?? existing.name_bn,
    father_name: input.fatherName ?? existing.father_name,
    mother_name: input.motherName ?? existing.mother_name,
    spouse_name: input.spouseName ?? existing.spouse_name,
    gender: input.gender ?? existing.gender,
    date_of_birth: input.dateOfBirth ?? existing.date_of_birth,
    nid_number: input.nidNumber ?? existing.nid_number,
    birth_certificate_no: input.birthCertificateNo ?? existing.birth_certificate_no,
    phone: input.phone ?? existing.phone,
    email: input.email ?? existing.email,
    occupation: input.occupation ?? existing.occupation,
    present_address: input.presentAddress ?? existing.present_address,
    permanent_address: input.permanentAddress ?? existing.permanent_address,
    photo_path: input.photoPath ?? existing.photo_path,
    branch_id: input.branchId ?? existing.branch_id,
  };

  const { rows } = await client.query(
    `UPDATE members SET name_en=$2, name_bn=$3, father_name=$4, mother_name=$5, spouse_name=$6,
        gender=$7, date_of_birth=$8, nid_number=$9, birth_certificate_no=$10, phone=$11, email=$12,
        occupation=$13, present_address=$14, permanent_address=$15, photo_path=$16,
        branch_id=$17, updated_at=now()
      WHERE id=$1 AND society_id=$18
      RETURNING *`,
    [
      memberId, merged.name_en, merged.name_bn, merged.father_name, merged.mother_name, merged.spouse_name,
      merged.gender, merged.date_of_birth, merged.nid_number, merged.birth_certificate_no, merged.phone,
      merged.email, merged.occupation, merged.present_address, merged.permanent_address, merged.photo_path,
      merged.branch_id, ctx.societyId,
    ]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId: merged.branch_id,
    userId: ctx.userId,
    action: 'member.updated',
    module: 'members',
    tableName: 'members',
    recordId: memberId,
    oldValues: { name_en: existing.name_en, phone: existing.phone, branch_id: existing.branch_id },
    newValues: { name_en: merged.name_en, phone: merged.phone, branch_id: merged.branch_id },
    ip: ctx.ip,
  });

  return rows[0];
}

async function changeStatus(client, ctx, memberId, { status, reason }) {
  if (!MEMBER_STATUSES.includes(status)) {
    throw unprocessable(`status must be one of ${MEMBER_STATUSES.join(', ')}`);
  }

  const { rows: existingRows } = await client.query(
    'SELECT id, status, branch_id FROM members WHERE id = $1 AND society_id = $2 FOR UPDATE',
    [memberId, ctx.societyId]
  );
  const existing = existingRows[0];
  if (!existing) throw notFound('Member not found');
  if (existing.status === status) throw conflict(`Member is already ${status}`);

  await client.query('UPDATE members SET status = $1, updated_at = now() WHERE id = $2', [status, memberId]);

  await client.query(
    `INSERT INTO member_status_history (society_id, member_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,$3,$4,$5,$6,now())`,
    // reason is NOT NULL in the schema: an empty string is the "not supplied" case.
    [ctx.societyId, memberId, existing.status, status, reason || '', ctx.userId]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId: existing.branch_id,
    userId: ctx.userId,
    action: 'member.status_changed',
    module: 'members',
    tableName: 'members',
    recordId: memberId,
    oldValues: { status: existing.status },
    newValues: { status, reason },
    ip: ctx.ip,
  });

  return { id: memberId, status };
}

async function addNominee(client, ctx, memberId, input) {
  const { rows: members } = await client.query(
    'SELECT id FROM members WHERE id = $1 AND society_id = $2',
    [memberId, ctx.societyId]
  );
  if (!members.length) throw notFound('Member not found');

  const { rows: sums } = await client.query(
    'SELECT COALESCE(sum(percentage), 0)::numeric AS used FROM member_nominees WHERE member_id = $1 AND society_id = $2',
    [memberId, ctx.societyId]
  );
  const used = Number(sums[0].used);
  if (used + input.percentage > 100) {
    throw unprocessable(`Nominee percentages would total ${used + input.percentage}%; maximum is 100%`);
  }

  const { rows } = await client.query(
    `INSERT INTO member_nominees (society_id, member_id, name_en, name_bn, relationship, nid_number,
       phone, address, percentage, document_path)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [
      ctx.societyId, memberId, input.nameEn, input.nameBn || input.nameEn, input.relationship,
      input.nidNumber || '', input.phone || '', input.address || '', input.percentage, input.documentPath || '',
    ]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    userId: ctx.userId,
    action: 'member.nominee_added',
    module: 'members',
    tableName: 'member_nominees',
    recordId: rows[0].id,
    newValues: { member_id: memberId, name_en: input.nameEn, percentage: input.percentage },
    ip: ctx.ip,
  });

  return rows[0];
}

async function addDocument(client, ctx, memberId, input) {
  const { rows: members } = await client.query(
    'SELECT id FROM members WHERE id = $1 AND society_id = $2',
    [memberId, ctx.societyId]
  );
  if (!members.length) throw notFound('Member not found');

  const { rows } = await client.query(
    `INSERT INTO member_documents (society_id, member_id, document_type, document_number, file_name,
       file_path, expiry_date, uploaded_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,now()) RETURNING *`,
    [ctx.societyId, memberId, input.documentType, input.documentNumber || '', input.fileName, input.filePath,
      input.expiryDate || null]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    userId: ctx.userId,
    action: 'member.document_added',
    module: 'members',
    tableName: 'member_documents',
    recordId: rows[0].id,
    newValues: { member_id: memberId, document_type: input.documentType, file_name: input.fileName },
    ip: ctx.ip,
  });

  return rows[0];
}

async function addShare(client, ctx, memberId, input) {
  if (!SHARE_TYPES.includes(input.transactionType)) {
    throw unprocessable(`transactionType must be one of ${SHARE_TYPES.join(', ')}`);
  }
  if (input.quantity <= 0) throw unprocessable('quantity must be greater than zero');

  const { rows: members } = await client.query(
    'SELECT id, branch_id, share_count, status FROM members WHERE id = $1 AND society_id = $2 FOR UPDATE',
    [memberId, ctx.societyId]
  );
  const member = members[0];
  if (!member) throw notFound('Member not found');
  if (member.status !== 'active' && input.transactionType === 'purchase') {
    throw conflict('Only active members can purchase shares');
  }

  const total = Number((input.quantity * input.unitPrice).toFixed(4));
  const { rows } = await client.query(
    `INSERT INTO member_shares (society_id, branch_id, member_id, share_certificate_no, transaction_type,
       quantity, unit_price, total_amount, transaction_date, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'posted') RETURNING *`,
    [ctx.societyId, member.branch_id, memberId, input.certificateNo, input.transactionType, input.quantity,
      input.unitPrice, total, input.transactionDate || new Date().toISOString().slice(0, 10)]
  );

  const delta = input.transactionType === 'purchase' ? input.quantity : -input.quantity;
  const nextCount = Number(member.share_count) + delta;
  if (nextCount < 0) throw unprocessable('Member does not hold enough shares for this transaction');
  await client.query('UPDATE members SET share_count = $1, updated_at = now() WHERE id = $2', [nextCount, memberId]);

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId: member.branch_id,
    userId: ctx.userId,
    action: `member.share_${input.transactionType}`,
    module: 'members',
    tableName: 'member_shares',
    recordId: rows[0].id,
    oldValues: { share_count: member.share_count },
    newValues: { share_count: nextCount, quantity: input.quantity, total_amount: total },
    ip: ctx.ip,
  });

  return { share: rows[0], shareCount: nextCount };
}

module.exports = { list, get, create, update, changeStatus, addNominee, addDocument, addShare, MEMBER_STATUSES };
