const mongoose = require('mongoose')
const User = require('../models/User')
const ApiError = require('../utils/ApiError')

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/
const APPROVAL_STATUS_VALUES = new Set([
  'not_submitted',
  'pending',
  'approved',
  'rejected',
])
const ACCOUNT_STATUS_VALUES = new Set(['active', 'pending', 'suspended'])
const ALLOWED_ORGANIZATION_TYPES = new Map([
  ['ngo', 'NGO'],
  ['orphanage', 'Orphanage'],
  ['old-age home', 'Old-Age Home'],
  ['community food centre', 'Community Food Centre'],
  ['shelter', 'Shelter'],
  ['other', 'Other'],
])
const PROTECTED_SUBMISSION_FIELDS = [
  'organizationApprovalStatus',
  'accountStatus',
  'isEmailVerified',
  'role',
  'organizationReviewedBy',
  'organizationReviewedAt',
  'organizationRejectionReason',
  'tokenVersion',
]

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function validateObjectIdParam(id, label = 'organization ID') {
  if (
    typeof id !== 'string' ||
    !OBJECT_ID_PATTERN.test(id) ||
    !mongoose.Types.ObjectId.isValid(id)
  ) {
    throw new ApiError(400, `Invalid ${label} format.`)
  }
}

function formatSafeOrganization(user) {
  const reviewer = user.organizationReviewedBy
  const formattedReviewer =
    reviewer && typeof reviewer === 'object' && reviewer._id
      ? {
          id: reviewer._id,
          fullName: reviewer.fullName,
          email: reviewer.email,
        }
      : reviewer || null

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    phone: user.phone,
    address: user.address,
    organizationName: user.organizationName,
    organizationType: user.organizationType,
    organizationDescription: user.organizationDescription,
    organizationDocumentUrls: Array.isArray(user.organizationDocumentUrls)
      ? user.organizationDocumentUrls
      : [],
    organizationApprovalStatus: user.organizationApprovalStatus,
    organizationRejectionReason: user.organizationRejectionReason || '',
    organizationReviewedBy: formattedReviewer,
    organizationReviewedAt: user.organizationReviewedAt || null,
    isEmailVerified: user.isEmailVerified,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function validateHttpDocumentUrls(urls) {
  if (urls === undefined) {
    return { valid: true, normalized: [] }
  }

  if (!Array.isArray(urls)) {
    return {
      valid: false,
      message: 'Organization document URLs must be provided as an array of URLs.',
    }
  }

  if (urls.length > 10) {
    return {
      valid: false,
      message: 'You can attach up to 10 organization document URLs.',
    }
  }

  const normalized = []
  for (const item of urls) {
    if (typeof item !== 'string' || !item.trim()) {
      return {
        valid: false,
        message: 'Each document URL must be a non-empty http(s) URL string.',
      }
    }

    const trimmed = item.trim()
    if (trimmed.length > 500) {
      return {
        valid: false,
        message: 'Document URL cannot exceed 500 characters.',
      }
    }

    let parsed
    try {
      parsed = new URL(trimmed)
    } catch {
      return {
        valid: false,
        message: 'Each document entry must be a valid http(s) URL reference.',
      }
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        valid: false,
        message:
          'Only http(s) document URLs are allowed; uploaded files must not be stored directly in the database.',
      }
    }

    normalized.push(trimmed)
  }

  return { valid: true, normalized }
}

/**
 * POST /api/v1/organizations/submit
 * Allows an authenticated email-verified receiver to submit or resubmit organization details for admin review.
 */
async function submitOrganization(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}

    const attemptedProtectedFields = PROTECTED_SUBMISSION_FIELDS.filter((field) =>
      Object.prototype.hasOwnProperty.call(body, field),
    )
    if (attemptedProtectedFields.length > 0) {
      throw new ApiError(
        403,
        'You are not authorized to set organization approval or account status fields directly.',
      )
    }

    const {
      organizationName,
      organizationType,
      organizationDescription,
      phone,
      address,
      organizationDocumentUrls,
    } = body

    const validationErrors = []

    const cleanOrgName =
      typeof organizationName === 'string' ? organizationName.trim() : ''
    if (!cleanOrgName) {
      validationErrors.push({
        field: 'organizationName',
        message: 'Organization name is required.',
      })
    } else if (cleanOrgName.length < 2 || cleanOrgName.length > 150) {
      validationErrors.push({
        field: 'organizationName',
        message: 'Organization name must be between 2 and 150 characters.',
      })
    }

    const rawOrgType =
      typeof organizationType === 'string' ? organizationType.trim() : ''
    const canonicalOrgType = ALLOWED_ORGANIZATION_TYPES.get(rawOrgType.toLowerCase())
    if (!rawOrgType) {
      validationErrors.push({
        field: 'organizationType',
        message: 'Organization type is required.',
      })
    } else if (!canonicalOrgType) {
      validationErrors.push({
        field: 'organizationType',
        message:
          'Organization type must be NGO, Orphanage, Old-Age Home, Community Food Centre, Shelter, or Other.',
      })
    }

    const cleanDescription =
      typeof organizationDescription === 'string'
        ? organizationDescription.trim()
        : ''
    if (!cleanDescription) {
      validationErrors.push({
        field: 'organizationDescription',
        message: 'Organization description is required.',
      })
    } else if (cleanDescription.length < 10 || cleanDescription.length > 1000) {
      validationErrors.push({
        field: 'organizationDescription',
        message: 'Organization description must be between 10 and 1000 characters.',
      })
    }

    const cleanPhone = typeof phone === 'string' ? phone.trim() : ''
    if (!cleanPhone) {
      validationErrors.push({
        field: 'phone',
        message: 'Contact phone number is required.',
      })
    } else if (cleanPhone.length > 25) {
      validationErrors.push({
        field: 'phone',
        message: 'Phone number cannot exceed 25 characters.',
      })
    }

    const cleanAddress = typeof address === 'string' ? address.trim() : ''
    if (!cleanAddress) {
      validationErrors.push({
        field: 'address',
        message: 'Organization address is required.',
      })
    } else if (cleanAddress.length > 300) {
      validationErrors.push({
        field: 'address',
        message: 'Address cannot exceed 300 characters.',
      })
    }

    const docUrlCheck = validateHttpDocumentUrls(organizationDocumentUrls)
    if (!docUrlCheck.valid) {
      validationErrors.push({
        field: 'organizationDocumentUrls',
        message: docUrlCheck.message,
      })
    }

    if (validationErrors.length > 0) {
      throw new ApiError(400, validationErrors[0].message, validationErrors)
    }

    const user = await User.findById(req.user.id).select('-password -__v')
    if (!user) {
      throw new ApiError(404, 'Receiver account not found.')
    }

    if (user.role !== 'receiver') {
      throw new ApiError(403, 'Only receiver accounts can submit organization details.')
    }

    if (user.accountStatus === 'suspended') {
      throw new ApiError(
        403,
        'Your account has been suspended. Please contact ShareBite support.',
      )
    }

    user.organizationName = cleanOrgName
    user.organizationType = canonicalOrgType
    user.organizationDescription = cleanDescription
    user.phone = cleanPhone
    user.address = cleanAddress
    if (organizationDocumentUrls !== undefined) {
      user.organizationDocumentUrls = docUrlCheck.normalized
    }

    user.organizationApprovalStatus = 'pending'
    user.organizationReviewedBy = null
    user.organizationReviewedAt = null
    user.organizationRejectionReason = ''
    user.accountStatus = 'pending'

    await user.save()

    return res.status(200).json({
      success: true,
      message: 'Organization details submitted for administrator review.',
      organization: formatSafeOrganization(user),
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/admin/organizations
 * Lists receiver organizations with filtering and pagination for administrator review.
 */
async function listOrganizationsForAdmin(req, res, next) {
  try {
    const query = req.query || {}

    const rawPage = query.page !== undefined ? Number(query.page) : 1
    const rawLimit = query.limit !== undefined ? Number(query.limit) : 10

    if (!Number.isInteger(rawPage) || rawPage < 1) {
      throw new ApiError(400, 'Page must be a positive integer.')
    }

    if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 50) {
      throw new ApiError(400, 'Limit must be an integer between 1 and 50.')
    }

    const filter = { role: 'receiver' }

    const approvalFilter =
      typeof query.approvalStatus === 'string' && query.approvalStatus.trim()
        ? query.approvalStatus.trim().toLowerCase()
        : typeof query.organizationApprovalStatus === 'string' &&
            query.organizationApprovalStatus.trim()
          ? query.organizationApprovalStatus.trim().toLowerCase()
          : ''

    if (approvalFilter) {
      if (!APPROVAL_STATUS_VALUES.has(approvalFilter)) {
        throw new ApiError(
          400,
          'Invalid approvalStatus filter. Use not_submitted, pending, approved, or rejected.',
        )
      }
      filter.organizationApprovalStatus = approvalFilter
    }

    if (typeof query.accountStatus === 'string' && query.accountStatus.trim()) {
      const accountFilter = query.accountStatus.trim().toLowerCase()
      if (!ACCOUNT_STATUS_VALUES.has(accountFilter)) {
        throw new ApiError(
          400,
          'Invalid accountStatus filter. Use active, pending, or suspended.',
        )
      }
      filter.accountStatus = accountFilter
    }

    if (query.isEmailVerified !== undefined && query.isEmailVerified !== '') {
      if (query.isEmailVerified === 'true' || query.isEmailVerified === true) {
        filter.isEmailVerified = true
      } else if (query.isEmailVerified === 'false' || query.isEmailVerified === false) {
        filter.isEmailVerified = false
      } else {
        throw new ApiError(400, 'Invalid isEmailVerified filter. Use true or false.')
      }
    }

    if (
      typeof query.organizationType === 'string' &&
      query.organizationType.trim()
    ) {
      const rawType = query.organizationType.trim()
      const canonicalType = ALLOWED_ORGANIZATION_TYPES.get(rawType.toLowerCase())
      if (!canonicalType) {
        throw new ApiError(400, 'Invalid organizationType filter.')
      }
      filter.organizationType = canonicalType
    }

    if (typeof query.search === 'string' && query.search.trim()) {
      const pattern = new RegExp(escapeRegex(query.search.trim()), 'i')
      filter.$or = [
        { organizationName: pattern },
        { fullName: pattern },
        { email: pattern },
        { address: pattern },
      ]
    }

    const sortOrder = query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 }
    const skip = (rawPage - 1) * rawLimit

    const [organizations, total] = await Promise.all([
      User.find(filter)
        .select('-password -__v -tokenVersion')
        .populate('organizationReviewedBy', 'fullName email')
        .sort(sortOrder)
        .skip(skip)
        .limit(rawLimit),
      User.countDocuments(filter),
    ])

    const totalPages = Math.max(1, Math.ceil(total / rawLimit))

    return res.status(200).json({
      success: true,
      organizations: organizations.map(formatSafeOrganization),
      pagination: {
        total,
        page: rawPage,
        limit: rawLimit,
        totalPages,
        hasNextPage: rawPage < totalPages,
        hasPrevPage: rawPage > 1,
      },
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * GET /api/v1/admin/organizations/:id
 * Returns detailed safe information for a single receiver organization.
 */
async function getOrganizationByIdForAdmin(req, res, next) {
  try {
    const { id } = req.params
    validateObjectIdParam(id)

    const organization = await User.findOne({ _id: id, role: 'receiver' })
      .select('-password -__v -tokenVersion')
      .populate('organizationReviewedBy', 'fullName email')

    if (!organization) {
      throw new ApiError(404, 'Receiver organization not found.')
    }

    return res.status(200).json({
      success: true,
      organization: formatSafeOrganization(organization),
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/admin/organizations/:id/approve
 * Approves a submitted receiver organization and activates the account only if email is verified.
 */
async function approveOrganization(req, res, next) {
  try {
    const { id } = req.params
    validateObjectIdParam(id)

    if (id === req.user.id) {
      throw new ApiError(
        403,
        'Administrators cannot approve their own account or organization.',
      )
    }

    const organization = await User.findById(id)
      .select('-password -__v -tokenVersion')

    if (!organization || organization.role !== 'receiver') {
      throw new ApiError(404, 'Receiver organization not found.')
    }

    if (organization.accountStatus === 'suspended') {
      throw new ApiError(400, 'Suspended organization accounts cannot be approved.')
    }

    if (organization.organizationApprovalStatus === 'not_submitted') {
      throw new ApiError(
        400,
        'Organization details have not been submitted for review yet.',
      )
    }

    organization.organizationApprovalStatus = 'approved'
    organization.organizationReviewedBy = req.user._id
    organization.organizationReviewedAt = new Date()
    organization.organizationRejectionReason = ''

    if (organization.isEmailVerified) {
      organization.accountStatus = 'active'
    }

    await organization.save()
    await organization.populate('organizationReviewedBy', 'fullName email')

    const message = organization.isEmailVerified
      ? 'Organization approved and account activated.'
      : 'Organization approved. Account remains pending until email verification is completed.'

    return res.status(200).json({
      success: true,
      message,
      organization: formatSafeOrganization(organization),
    })
  } catch (error) {
    return next(error)
  }
}

/**
 * PATCH /api/v1/admin/organizations/:id/reject
 * Rejects a submitted receiver organization with a mandatory rejection reason.
 */
async function rejectOrganization(req, res, next) {
  try {
    const { id } = req.params
    validateObjectIdParam(id)

    if (id === req.user.id) {
      throw new ApiError(
        403,
        'Administrators cannot reject their own account or organization.',
      )
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const rawReason = body.reason !== undefined ? body.reason : body.rejectionReason
    const cleanReason = typeof rawReason === 'string' ? rawReason.trim() : ''

    if (!cleanReason) {
      throw new ApiError(400, 'A rejection reason is required.', [
        { field: 'reason', message: 'A rejection reason is required.' },
      ])
    }

    if (cleanReason.length > 500) {
      throw new ApiError(400, 'Rejection reason cannot exceed 500 characters.', [
        { field: 'reason', message: 'Rejection reason cannot exceed 500 characters.' },
      ])
    }

    const organization = await User.findById(id)
      .select('-password -__v')

    if (!organization || organization.role !== 'receiver') {
      throw new ApiError(404, 'Receiver organization not found.')
    }

    if (organization.organizationApprovalStatus === 'not_submitted') {
      throw new ApiError(
        400,
        'Organization details have not been submitted for review yet.',
      )
    }

    organization.organizationApprovalStatus = 'rejected'
    organization.organizationReviewedBy = req.user._id
    organization.organizationReviewedAt = new Date()
    organization.organizationRejectionReason = cleanReason

    if (organization.accountStatus !== 'suspended') {
      organization.accountStatus = 'pending'
    }
    organization.tokenVersion =
      (Number.isInteger(organization.tokenVersion) ? organization.tokenVersion : 0) + 1

    await organization.save()
    await organization.populate('organizationReviewedBy', 'fullName email')

    return res.status(200).json({
      success: true,
      message: 'Organization application rejected.',
      organization: formatSafeOrganization(organization),
    })
  } catch (error) {
    return next(error)
  }
}

module.exports = {
  submitOrganization,
  listOrganizationsForAdmin,
  getOrganizationByIdForAdmin,
  approveOrganization,
  rejectOrganization,
}
