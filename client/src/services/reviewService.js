import { apiClient } from './apiClient.js'

export async function submitHandoverReview({ requestId, rating, comment = '' }) {
  const { data } = await apiClient.post('/reviews', {
    requestId,
    rating: Number(rating),
    comment: typeof comment === 'string' ? comment.trim() : '',
  })
  return data
}

export async function fetchMyReceivedReviews(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.reviewType) query.reviewType = params.reviewType

  const { data } = await apiClient.get('/reviews/my', { params: query })
  return data
}

export async function fetchMySubmittedReviews(params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.reviewType) query.reviewType = params.reviewType

  const { data } = await apiClient.get('/reviews/my-submitted', {
    params: query,
  })
  return data
}

export async function fetchPublicUserReviews(userId, params = {}) {
  const query = {}
  if (params.page) query.page = params.page
  if (params.limit) query.limit = params.limit
  if (params.reviewType) query.reviewType = params.reviewType

  const { data } = await apiClient.get(`/reviews/user/${userId}`, {
    params: query,
  })
  return data
}
