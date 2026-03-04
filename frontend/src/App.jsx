import { useState, useEffect } from 'react'
import JobOrderList from './components/JobOrderList'
import JobOrderForm from './components/JobOrderForm'
import JobOrderDetail from './components/JobOrderDetail'
import TrackOrder from './components/TrackOrder'
import Dashboard from './components/Dashboard'

function App() {
  const [view, setView] = useState('dashboard')
  const [jobOrders, setJobOrders] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [editingOrder, setEditingOrder] = useState(null)
  const [stats, setStats] = useState(null)
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' })
  const [loading, setLoading] = useState(false)

  const fetchJobOrders = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.status) params.append('status', filters.status)
      if (filters.priority) params.append('priority', filters.priority)
      if (filters.search) params.append('search', filters.search)
      
      const response = await fetch(`/api/job-orders?${params}`)
      const data = await response.json()
      setJobOrders(data)
    } catch (error) {
      console.error('Error fetching job orders:', error)
    }
    setLoading(false)
  }

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats')
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  useEffect(() => {
    fetchJobOrders()
    fetchStats()
  }, [filters])

  const handleCreateOrder = async (orderData) => {
    try {
      const response = await fetch('/api/job-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
      if (response.ok) {
        fetchJobOrders()
        fetchStats()
        setView('list')
      }
    } catch (error) {
      console.error('Error creating job order:', error)
    }
  }

  const handleUpdateOrder = async (id, orderData) => {
    try {
      const response = await fetch(`/api/job-orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      })
      if (response.ok) {
        fetchJobOrders()
        fetchStats()
        setEditingOrder(null)
        setView('list')
      }
    } catch (error) {
      console.error('Error updating job order:', error)
    }
  }

  const handleDeleteOrder = async (id) => {
    if (!confirm('Are you sure you want to delete this job order?')) return
    
    try {
      const response = await fetch(`/api/job-orders/${id}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        fetchJobOrders()
        fetchStats()
        setSelectedOrder(null)
        setView('list')
      }
    } catch (error) {
      console.error('Error deleting job order:', error)
    }
  }

  const handleViewOrder = async (id) => {
    try {
      const response = await fetch(`/api/job-orders/${id}`)
      const data = await response.json()
      setSelectedOrder(data)
      setView('detail')
    } catch (error) {
      console.error('Error fetching job order:', error)
    }
  }

  const handleEditOrder = (order) => {
    setEditingOrder(order)
    setView('edit')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                📋 Job Order Tracking
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setView('dashboard')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  view === 'dashboard' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setView('list')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  view === 'list' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Job Orders
              </button>
              <button
                onClick={() => { setEditingOrder(null); setView('create'); }}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  view === 'create' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                New Order
              </button>
              <button
                onClick={() => setView('track')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  view === 'track' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Track Order
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'dashboard' && (
          <Dashboard 
            stats={stats} 
            recentOrders={jobOrders.slice(0, 5)}
            onViewOrder={handleViewOrder}
          />
        )}
        
        {view === 'list' && (
          <JobOrderList
            jobOrders={jobOrders}
            filters={filters}
            setFilters={setFilters}
            onViewOrder={handleViewOrder}
            onEditOrder={handleEditOrder}
            onDeleteOrder={handleDeleteOrder}
            loading={loading}
          />
        )}
        
        {view === 'create' && (
          <JobOrderForm
            onSubmit={handleCreateOrder}
            onCancel={() => setView('list')}
          />
        )}
        
        {view === 'edit' && editingOrder && (
          <JobOrderForm
            initialData={editingOrder}
            onSubmit={(data) => handleUpdateOrder(editingOrder.id, data)}
            onCancel={() => { setEditingOrder(null); setView('list'); }}
          />
        )}
        
        {view === 'detail' && selectedOrder && (
          <JobOrderDetail
            order={selectedOrder}
            onEdit={() => handleEditOrder(selectedOrder)}
            onDelete={() => handleDeleteOrder(selectedOrder.id)}
            onBack={() => setView('list')}
            onStatusChange={(newStatus) => handleUpdateOrder(selectedOrder.id, { status: newStatus })}
          />
        )}
        
        {view === 'track' && (
          <TrackOrder />
        )}
      </main>
    </div>
  )
}

export default App
