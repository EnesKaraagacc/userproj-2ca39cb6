import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { fetchJobOrder, deleteJobOrder, updateJobOrderStatus } from '../api/jobOrders'
import StatusBadge from '../components/StatusBadge'
import PriorityBadge from '../components/PriorityBadge'

function JobOrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [jobOrder, setJobOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [statusModal, setStatusModal] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [statusNote, setStatusNote] = useState('')
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    loadJobOrder()
  }, [id])

  async function loadJobOrder() {
    try {
      setLoading(true)
      const data = await fetchJobOrder(id)
      setJobOrder(data)
      setNewStatus(data.status)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    try {
      await deleteJobOrder(id)
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleStatusUpdate() {
    try {
      setUpdating(true)
      const updated = await updateJobOrderStatus(id, newStatus, statusNote)
      setJobOrder(updated)
      setStatusModal(false)
      setStatusNote('')
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (error && !jobOrder) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">{error}</div>
        <Link to="/" className="text-indigo-600 hover:text-indigo-500">
          Back to list
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to List
        </Link>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold text-gray-900">{jobOrder.title}</h1>
              <StatusBadge status={jobOrder.status} />
              <PriorityBadge priority={jobOrder.priority} />
            </div>
            <p className="text-sm text-gray-500 mt-1 font-mono">Order #{jobOrder.id.slice(0, 8)}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setStatusModal(true)}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Update Status
            </button>
            <Link
              to={`/job-orders/${id}/edit`}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit
            </Link>
            <button
              onClick={() => setDeleteConfirm(true)}
              className="inline-flex items-center px-3 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {jobOrder.description && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">Description</h3>
                  <p className="text-gray-900 whitespace-pre-wrap">{jobOrder.description}</p>
                </div>
              )}

              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Customer Information</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Name</p>
                      <p className="text-sm font-medium text-gray-900">{jobOrder.customer_name}</p>
                    </div>
                    {jobOrder.customer_email && (
                      <div>
                        <p className="text-xs text-gray-500">Email</p>
                        <a href={`mailto:${jobOrder.customer_email}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                          {jobOrder.customer_email}
                        </a>
                      </div>
                    )}
                    {jobOrder.customer_phone && (
                      <div>
                        <p className="text-xs text-gray-500">Phone</p>
                        <a href={`tel:${jobOrder.customer_phone}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                          {jobOrder.customer_phone}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {jobOrder.notes && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">Notes</h3>
                  <p className="text-gray-900 whitespace-pre-wrap">{jobOrder.notes}</p>
                </div>
              )}

              <div>
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Status History</h3>
                {jobOrder.statusHistory && jobOrder.statusHistory.length > 0 ? (
                  <div className="flow-root">
                    <ul className="-mb-8">
                      {jobOrder.statusHistory.map((item, idx) => (
                        <li key={item.id}>
                          <div className="relative pb-8">
                            {idx !== jobOrder.statusHistory.length - 1 && (
                              <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                            )}
                            <div className="relative flex space-x-3">
                              <div>
                                <span className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center ring-8 ring-white">
                                  <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                  </svg>
                                </span>
                              </div>
                              <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                <div>
                                  <p className="text-sm text-gray-900">
                                    <StatusBadge status={item.status} />
                                    <span className="ml-2 text-gray-600">{item.notes}</span>
                                  </p>
                                </div>
                                <div className="text-right text-xs whitespace-nowrap text-gray-500">
                                  {new Date(item.created_at).toLocaleString()}
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">No status history available.</p>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Order Details</h3>
                <dl className="space-y-3">
                  {jobOrder.assigned_to && (
                    <div>
                      <dt className="text-xs text-gray-500">Assigned To</dt>
                      <dd className="text-sm font-medium text-gray-900">{jobOrder.assigned_to}</dd>
                    </div>
                  )}
                  {jobOrder.due_date && (
                    <div>
                      <dt className="text-xs text-gray-500">Due Date</dt>
                      <dd className="text-sm font-medium text-gray-900">
                        {new Date(jobOrder.due_date).toLocaleDateString()}
                      </dd>
                    </div>
                  )}
                  {jobOrder.estimated_cost && (
                    <div>
                      <dt className="text-xs text-gray-500">Estimated Cost</dt>
                      <dd className="text-sm font-medium text-gray-900">
                        ${parseFloat(jobOrder.estimated_cost).toFixed(2)}
                      </dd>
                    </div>
                  )}
                  {jobOrder.actual_cost && (
                    <div>
                      <dt className="text-xs text-gray-500">Actual Cost</dt>
                      <dd className="text-sm font-medium text-gray-900">
                        ${parseFloat(jobOrder.actual_cost).toFixed(2)}
                      </dd>
                    </div>
                  )}
                  <div className="pt-2 border-t border-gray-200">
                    <dt className="text-xs text-gray-500">Created</dt>
                    <dd className="text-sm text-gray-900">
                      {new Date(jobOrder.created_at).toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">Last Updated</dt>
                    <dd className="text-sm text-gray-900">
                      {new Date(jobOrder.updated_at).toLocaleString()}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto">
              <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="mt-4 text-lg font-medium text-gray-900 text-center">Delete Job Order</h3>
            <p className="mt-2 text-sm text-gray-500 text-center">
              Are you sure you want to delete this job order? This action cannot be undone.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteConfirm(false)}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {statusModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Update Status</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="newStatus" className="block text-sm font-medium text-gray-700">
                  New Status
                </label>
                <select
                  id="newStatus"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="on_hold">On Hold</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label htmlFor="statusNote" className="block text-sm font-medium text-gray-700">
                  Note (optional)
                </label>
                <textarea
                  id="statusNote"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border px-3 py-2"
                  placeholder="Add a note about this status change..."
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setStatusModal(false)
                  setNewStatus(jobOrder.status)
                  setStatusNote('')
                }}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                disabled={updating || newStatus === jobOrder.status}
                className="flex-1 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default JobOrderDetail
