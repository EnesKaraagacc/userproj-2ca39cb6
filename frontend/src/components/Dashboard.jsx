function Dashboard({ stats, recentOrders, onViewOrder }) {
  const statCards = [
    { label: 'Total Orders', value: stats?.total || 0, color: 'bg-blue-500', icon: '📊' },
    { label: 'Pending', value: stats?.pending || 0, color: 'bg-yellow-500', icon: '⏳' },
    { label: 'In Progress', value: stats?.in_progress || 0, color: 'bg-indigo-500', icon: '🔄' },
    { label: 'Completed', value: stats?.completed || 0, color: 'bg-green-500', icon: '✅' },
    { label: 'On Hold', value: stats?.on_hold || 0, color: 'bg-orange-500', icon: '⏸️' },
    { label: 'Cancelled', value: stats?.cancelled || 0, color: 'bg-red-500', icon: '❌' }
  ]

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

  const formatStatus = (status) => {
    return status?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown'
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statCards.map((stat) => (
            <div key={stat.label} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <span className="text-2xl">{stat.icon}</span>
                <span className={`${stat.color} text-white text-xs px-2 py-1 rounded-full`}>
                  {stat.value}
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Job Orders</h3>
        {recentOrders && recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Order #</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Title</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Customer</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Created</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr 
                    key={order.id} 
                    className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => onViewOrder(order.id)}
                  >
                    <td className="py-3 px-4 text-sm font-mono text-blue-600">{order.order_number}</td>
                    <td className="py-3 px-4 text-sm text-gray-900">{order.title}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{order.customer_name}</td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${getStatusBadge(order.status)}`}>
                        {formatStatus(order.status)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No job orders yet. Create your first order to get started!</p>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-3">
              <span className="text-xl">➕</span>
              <span className="text-sm font-medium text-blue-700">Create New Job Order</span>
            </button>
            <button className="w-full text-left px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors flex items-center gap-3">
              <span className="text-xl">🔍</span>
              <span className="text-sm font-medium text-green-700">Track an Order</span>
            </button>
            <button className="w-full text-left px-4 py-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors flex items-center gap-3">
              <span className="text-xl">📋</span>
              <span className="text-sm font-medium text-purple-700">View All Orders</span>
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
          {stats && stats.total > 0 ? (
            <div className="space-y-3">
              {[
                { key: 'pending', label: 'Pending', color: 'bg-yellow-500' },
                { key: 'in_progress', label: 'In Progress', color: 'bg-indigo-500' },
                { key: 'completed', label: 'Completed', color: 'bg-green-500' },
                { key: 'on_hold', label: 'On Hold', color: 'bg-orange-500' },
                { key: 'cancelled', label: 'Cancelled', color: 'bg-red-500' }
              ].map(({ key, label, color }) => {
                const percentage = stats.total > 0 ? ((stats[key] || 0) / stats.total * 100).toFixed(0) : 0
                return (
                  <div key={key}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{label}</span>
                      <span className="text-gray-900 font-medium">{stats[key] || 0} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`${color} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4">No data to display</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
