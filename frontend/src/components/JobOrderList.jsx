function JobOrderList({ jobOrders, filters, setFilters, onViewOrder, onEditOrder, onDeleteOrder, loading }) {
  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      in_progress: 'bg-indigo-100 text-indigo-800',
      completed: 'bg-green-100 text-green-800',
      on_hold: 'bg-orange-100 text-orange-800',
      cancelled: 'bg-red-100 text-red-800'
    }
    return styles[status] || 'bg-gray-100 text-gray-800'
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Job Orders</h2>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search orders..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="input-field w-full md:w-64"
          />
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="input-field w-full md:w-40"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="on_hold">On Hold</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            className="input-field w-full md:w-40"
          >
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading job orders...</p>
        </div>
      ) : jobOrders.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-xl text-gray-400 mb-2">📋</p>
          <p className="text-gray-600">No job orders found</p>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or create a new order</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobOrders.map((order) => (
            <div 
              key={order.id} 
              className="card hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => onViewOrder(order.id)}
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                      {order.order_number}
                    </span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getStatusBadge(order.status)}`}>
                      {formatStatus(order.status)}
                    </span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getPriorityBadge(order.priority)}`}>
                      {order.priority?.charAt(0).toUpperCase() + order.priority?.slice(1)}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{order.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Customer: <span className="font-medium">{order.customer_name}</span>
                  </p>
                  {order.assigned_to && (
                    <p className="text-sm text-gray-500 mt-1">
                      Assigned to: {order.assigned_to}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="text-sm text-gray-500">
                    Created: {new Date(order.created_at).toLocaleDateString()}
                  </div>
                  {order.estimated_completion && (
                    <div className="text-sm text-gray-500">
                      Due: {new Date(order.estimated_completion).toLocaleDateString()}
                    </div>
                  )}
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onEditOrder(order)}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDeleteOrder(order.id)}
                      className="text-sm text-red-600 hover:text-red-800 font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default JobOrderList
