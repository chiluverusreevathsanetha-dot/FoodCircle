const AdminAuditLog = require('../models/AdminAuditLog')

/**
 * Records an immutable administrative audit entry.
 * Supports optional error tolerance or strict persistence depending on caller needs.
 */
async function recordAdminAuditLog({
  adminId,
  actionType,
  targetType,
  targetId = null,
  targetSummary = '',
  reason = '',
  previousState = null,
  newState = null,
}) {
  return AdminAuditLog.create({
    admin: adminId,
    actionType,
    targetType,
    targetId,
    targetSummary: String(targetSummary || '').trim().slice(0, 200),
    reason: String(reason || '').trim().slice(0, 500),
    previousState,
    newState,
  })
}

async function recordAdminAuditLogSafe(entry) {
  try {
    return await recordAdminAuditLog(entry)
  } catch (error) {
    console.error('Admin audit log write failed:', error.message)
    return null
  }
}

function formatAuditLogResponse(doc) {
  const adminObj =
    doc.admin && typeof doc.admin === 'object' ? doc.admin : null

  return {
    id: String(doc._id),
    admin: adminObj
      ? {
          id: String(adminObj._id),
          fullName: adminObj.fullName || '',
          role: adminObj.role || 'admin',
        }
      : doc.admin
        ? String(doc.admin)
        : null,
    actionType: doc.actionType,
    targetType: doc.targetType,
    targetId: doc.targetId ? String(doc.targetId) : null,
    targetSummary: doc.targetSummary || '',
    reason: doc.reason || '',
    previousState: doc.previousState || null,
    newState: doc.newState || null,
    createdAt: doc.createdAt,
  }
}

async function listAdminAuditLogs({
  page = 1,
  limit = 20,
  actionType,
  targetType,
  targetId,
  adminId,
  dateFrom,
  dateTo,
}) {
  const filter = {}
  if (actionType) filter.actionType = actionType
  if (targetType) filter.targetType = targetType
  if (targetId) filter.targetId = targetId
  if (adminId) filter.admin = adminId
  if (dateFrom || dateTo) {
    filter.createdAt = {}
    if (dateFrom) filter.createdAt.$gte = dateFrom
    if (dateTo) filter.createdAt.$lte = dateTo
  }

  const skip = (page - 1) * limit
  const [total, docs] = await Promise.all([
    AdminAuditLog.countDocuments(filter),
    AdminAuditLog.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate('admin', 'fullName role')
      .lean(),
  ])

  const totalPages = total > 0 ? Math.ceil(total / limit) : 0

  return {
    auditLogs: docs.map(formatAuditLogResponse),
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  }
}

module.exports = {
  recordAdminAuditLog,
  recordAdminAuditLogSafe,
  listAdminAuditLogs,
}
