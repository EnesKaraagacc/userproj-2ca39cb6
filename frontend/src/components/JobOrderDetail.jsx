function JobOrderDetail({ order, onEdit, onDelete, onBack, onStatusChange }) {
  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      in_progress: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      completed: 'bg-green-100 text-green-800 border-green-200',
      on_hold: 'bg-orange-100 text-orange-800 border-orange-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    }
    return styles[status] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getPriorityBadge = (priority) => {
    const styles = {
      low: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    }
    return styles[priority] || 'bg-gray-100 text-gray-800'
  }

  const formatStatus = (status) => {
    return status?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown'
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString()
  }

  const statusOptions = ['pending', 'in_progress', 'completed', 'on_hold', 'cancelled']

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <span>←</span>
          <span>Back to List</span>
        </button>
        <div className="flex gap-3">
          <button onClick={onEdit} className="btn-primary">
            Edit Order
          </button>
          <button onClick={onDelete} className="btn-danger">
            Delete Order
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-lg text-blue-600 bg-blue-50 px-3 py-1 rounded">
                {order.order_number}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{order.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`text-sm font-medium px-3 py-1 rounded-full border ${getStatusBadge(order.status)}`}>
              {formatStatus(order.status)}
            </span>
            <span className={`text-sm font-medium px-3 py-1 rounded-full ${getPriorityBadge(order.priority)}`}>
              {order.priority?.charAt(0).toUpperCase() + order.priority?.slice(1)} Priority
            </span>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Quick Status Update</h3>
          <div className="flex flex-wrap gap-2">
            {statusOptions.map((status) => (
              <button
                key={status}
                onClick={() => onStatusChange(status)}
                disabled={order.status === status}
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  order.status === status
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                {formatStatus(status)}
              </button>
            ))}
          </div>
        </div>

        {order.description && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{order.description}</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Customer Information</h3>
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-medium text-gray-900">{order.customer_name}</p>
            </div>
            {order.customer_email && (
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium text-gray-900">
                  <a href={`mailto:${order.customer_email}`} className="text-blue-600 hover:underline">
                    {order.customer_email}
                  </a>
                </p>
              </div>
            )}
            {order.customer_phone && (
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium text-gray-900">
                  <a href={`tel:${order.customer_phone}`} className="text-blue-600 hover:underline">
                    {order.customer_phone}
                  </a>
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Order Details</h3>
            {order.assigned_to && (
              <div>
                <p className="text-sm text-gray-500">Assigned To</p>
                <p className="font-medium text-gray-900">{order.assigned_to}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-500">Created</p>
              <p className="font-medium text-gray-900">{formatDate(order.created_at)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="font-medium text-gray-900">{formatDate(order.updated_at)}</p>
            </div>
            {order.estimated_completion && (
              <div>
                <p className="text-sm text-gray-500">Estimated Completion</p>
                <p className="font-medium text-gray-900">{new Date(order.estimated_completion).toLocaleDateString()}</p>
              </div>
            )}
            {order.actual_completion && (
              <div>
                <p className="text-sm text-gray-500">Actual Completion</p>
                <p className="font-medium text-gray-900">{formatDate(order.actual_completion)}</p>
              </div>
            )}
          </div>
        </div>

        {order.notes && (
          <div className="mt-6 pt-6 border-t">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Notes</h3>
            <p className="text-gray-700 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg">{order.notes}</p>
          </div>
        )}
      </div>

      {order.status_history && order.status_history.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status History</h3>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
            <div className="space-y-4">
              {order.status_history.map((history, index) => (
                <div key={history.id} className="relative pl-10">
                  <div className="absolute left-2.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      {history.old_status && (
                        <>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusBadge(history.old_status)}`}>
                            {formatStatus(history.old_status)}
                          </span>
                          <span className="text-gray-400">→</span>
                        </>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusBadge(history.new_status)}`}>
                        {formatStatus(history.new_status)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{history.notes}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(history.changed_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default JobOrderDetail
