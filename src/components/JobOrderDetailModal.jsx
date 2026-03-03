import { useState, useEffect } from 'react';
import { fetchJobOrder } from '../api/jobOrders';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

function JobOrderDetailModal({ orderId, onClose, onEdit }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadOrder() {
      try {
        const data = await fetchJobOrder(orderId);
        setOrder(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [orderId]);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatShortDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        <div className="inline-block w-full max-w-3xl my-8 overflow-hidden text-left align-middle transition-all transform bg-white rounded-lg shadow-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Job Order Details</h3>
            <div className="flex items-center gap-2">
              {order && (
                <button
                  onClick={onEdit}
                  className="px-3 py-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
                >
                  Edit
                </button>
              )}
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <div className="px-6 py-4 max-h-[calc(100vh-200px)] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-500">{error}</p>
              </div>
            ) : order ? (
              <div className="space-y-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-500 font-mono">{order.order_number}</p>
                    <h2 className="text-2xl font-bold text-gray-900 mt-1">{order.title}</h2>
                    {order.description && (
                      <p className="text-gray-600 mt-2">{order.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={order.status} />
                    <PriorityBadge priority={order.priority} />
                    {order.is_followed && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        Following
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Client Name</p>
                    <p className="mt-1 text-gray-900">{order.client_name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Client Email</p>
                    <p className="mt-1 text-gray-900">{order.client_email || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Client Phone</p>
                    <p className="mt-1 text-gray-900">{order.client_phone || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Assigned To</p>
                    <p className="mt-1 text-gray-900">{order.assigned_to || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Estimated Completion</p>
                    <p className="mt-1 text-gray-900">{formatShortDate(order.estimated_completion)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Actual Completion</p>
                    <p className="mt-1 text-gray-900">{formatShortDate(order.actual_completion)}</p>
                  </div>
                </div>

                {order.notes && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Notes</p>
                    <p className="mt-1 text-gray-900 whitespace-pre-wrap bg-gray-50 p-3 rounded-lg">{order.notes}</p>
                  </div>
                )}

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium text-gray-500">Created</p>
                    <p className="text-sm text-gray-900">{formatDate(order.created_at)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500">Last Updated</p>
                    <p className="text-sm text-gray-900">{formatDate(order.updated_at)}</p>
                  </div>
                </div>

                {order.status_history && order.status_history.length > 0 && (
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Status History</h4>
                    <div className="space-y-3">
                      {order.status_history.map((history, index) => (
                        <div key={history.id || index} className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-2 h-2 mt-2 rounded-full bg-indigo-500"></div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-900">
                              {history.old_status ? (
                                <>
                                  Changed from <StatusBadge status={history.old_status} /> to <StatusBadge status={history.new_status} />
                                </>
                              ) : (
                                <>
                                  Initial status: <StatusBadge status={history.new_status} />
                                </>
                              )}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">{formatDate(history.changed_at)}</p>
                            {history.notes && (
                              <p className="text-xs text-gray-600 mt-1">{history.notes}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-end px-6 py-4 border-t border-gray-200 bg-gray-50">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JobOrderDetailModal;
