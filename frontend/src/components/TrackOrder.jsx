import { useState } from 'react'

function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState('')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleTrack = async (e) => {
    e.preventDefault()
    if (!orderNumber.trim()) {
      setError('Please enter an order number')
      return
    }

    setLoading(true)
    setError('')
    setOrder(null)

    try {
      const response = await fetch(`/api/job-orders/track/${orderNumber.trim()}`)
      if (response.ok) {
        const data = await response.json()
        setOrder(data)
      } else if (response.status === 404) {
        setError('Order not found. Please check the order number and try again.')
      } else {
        setError('Failed to track order. Please try again.')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    }
    setLoading(false)
  }

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      in_progress: 'bg-indigo-100 text-indigo-800 border-indigo-300',
      completed: 'bg-green-100 text-green-800 border-green-300',
      on_hold: 'bg-orange-100 text-orange-800 border-orange-300',
      cancelled: 'bg-red-100 text-red-800 border-red-300'
    }
    return styles[status] || 'bg-gray-100 text-gray-800 border-gray-300'
  }

  const formatStatus = (status) => {
    return status?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Unknown'
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString()
  }

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      in_progress: '🔄',
      completed: '✅',
      on_hold: '⏸️',
      cancelled: '❌'
    }
    return icons[status] || '📋'
  }

  const getStatusStep = (status) => {
    const steps = ['pending', 'in_progress', 'completed']
    const index = steps.indexOf(status)
    return index === -1 ? 0 : index
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Track Your Order</h2>
        <p className="text-gray-600">Enter your order number to see the current status</p>
      </div>

      <div className="card">
        <form onSubmit={handleTrack} className="flex gap-3">
          <input
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="Enter order number (e.g., JO-ABC123-XYZ)"
            className="input-field flex-1 font-mono"
          />
          <button
            type="submit"
            disabled={loading}
            className="btn-primary whitespace-nowrap"
          >
            {loading ? 'Tracking...' : 'Track Order'}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}
      </div>

      {order && (
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm text-gray-500">Order Number</p>
                <p className="text-xl font-mono font-bold text-blue-600">{order.order_number}</p>
              </div>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 ${getStatusBadge(order.status)}`}>
                <span className="text-xl">{getStatusIcon(order.status)}</span>
                <span className="font-semibold">{formatStatus(order.status)}</span>
              </div>
            </div>

            {!['on_hold', 'cancelled'].includes(order.status) && (
              <div className="mb-8">
                <div className="relative">
                  <div className="flex justify-between mb-2">
                    {['Pending', 'In Progress', 'Completed'].map((step, index) => (
                      <div 
                        key={step}
                        className={`text-xs font-medium ${
                          index <= getStatusStep(order.status) ? 'text-blue-600' : 'text-gray-400'
                        }`}
                      >
                        {step}
                      </div>
                    ))}
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full">
                    <div 
                      className="h-2 bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${((getStatusStep(order.status) + 1) / 3) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    {[0, 1, 2].map((index) => (
                      <div 
                        key={index}
                        className={`w-4 h-4 rounded-full border-2 ${
                          index <= getStatusStep(order.status)
                            ? 'bg-blue-600 border-blue-600'
                            : 'bg-white border-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Order Information</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">Title</p>
                    <p className="font-medium text-gray-900">{order.title}</p>
                  </div>
                  {order.description && (
                    <div>
                      <p className="text-sm text-gray-500">Description</p>
                      <p className="text-gray-700">{order.description}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-500">Priority</p>
                    <p className="font-medium text-gray-900 capitalize">{order.priority}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Timeline</h3>
                <div className="space-y-3">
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
                      <p className="font-medium text-gray-900">
                        {new Date(order.estimated_completion).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {order.status_history && order.status_history.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Updates</h3>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                <div className="space-y-4">
                  {order.status_history.map((history) => (
                    <div key={history.id} className="relative pl-10">
                      <div className={`absolute left-2.5 w-3 h-3 rounded-full border-2 border-white ${
                        history.new_status === 'completed' ? 'bg-green-500' :
                        history.new_status === 'cancelled' ? 'bg-red-500' :
                        'bg-blue-500'
                      }`}></div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{getStatusIcon(history.new_status)}</span>
                          <span className="font-medium text-gray-900">
                            {formatStatus(history.new_status)}
                          </span>
                        </div>
                        {history.notes && (
                          <p className="text-sm text-gray-600">{history.notes}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {formatDate(history.changed_at)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default TrackOrder
