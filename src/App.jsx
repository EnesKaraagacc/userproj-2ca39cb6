import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import StatsCards from './components/StatsCards';
import FilterBar from './components/FilterBar';
import JobOrderTable from './components/JobOrderTable';
import JobOrderModal from './components/JobOrderModal';
import JobOrderDetailModal from './components/JobOrderDetailModal';
import ConfirmModal from './components/ConfirmModal';
import Toast from './components/Toast';
import { 
  fetchJobOrders, 
  createJobOrder, 
  updateJobOrder, 
  deleteJobOrder,
  followJobOrder,
  unfollowJobOrder,
  fetchStats 
} from './api/jobOrders';

function App() {
  const [jobOrders, setJobOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    search: '',
    followed: false,
    sortBy: 'created_at',
    sortOrder: 'desc'
  });
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [deletingOrder, setDeletingOrder] = useState(null);
  
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [ordersData, statsData] = await Promise.all([
        fetchJobOrders(filters),
        fetchStats()
      ]);
      setJobOrders(ordersData);
      setStats(statsData);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (data) => {
    try {
      await createJobOrder(data);
      showToast('Job order created successfully');
      setIsCreateModalOpen(false);
      loadData();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleUpdate = async (data) => {
    try {
      await updateJobOrder(editingOrder.id, data);
      showToast('Job order updated successfully');
      setEditingOrder(null);
      loadData();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteJobOrder(deletingOrder.id);
      showToast('Job order deleted successfully');
      setDeletingOrder(null);
      loadData();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleFollow = async (order) => {
    try {
      if (order.is_followed) {
        await unfollowJobOrder(order.id);
        showToast('Unfollowed job order');
      } else {
        await followJobOrder(order.id);
        showToast('Now following job order');
      }
      loadData();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleStatusChange = async (order, newStatus) => {
    try {
      await updateJobOrder(order.id, { status: newStatus });
      showToast(`Status updated to ${newStatus.replace('_', ' ')}`);
      loadData();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onCreateNew={() => setIsCreateModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <StatsCards stats={stats} />
        
        <FilterBar 
          filters={filters} 
          onFilterChange={setFilters}
        />
        
        <JobOrderTable
          orders={jobOrders}
          loading={loading}
          onView={setViewingOrder}
          onEdit={setEditingOrder}
          onDelete={setDeletingOrder}
          onFollow={handleFollow}
          onStatusChange={handleStatusChange}
          sortBy={filters.sortBy}
          sortOrder={filters.sortOrder}
          onSort={(sortBy) => {
            setFilters(prev => ({
              ...prev,
              sortBy,
              sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'desc' ? 'asc' : 'desc'
            }));
          }}
        />
      </main>

      {isCreateModalOpen && (
        <JobOrderModal
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreate}
        />
      )}

      {editingOrder && (
        <JobOrderModal
          order={editingOrder}
          onClose={() => setEditingOrder(null)}
          onSubmit={handleUpdate}
        />
      )}

      {viewingOrder && (
        <JobOrderDetailModal
          orderId={viewingOrder.id}
          onClose={() => setViewingOrder(null)}
          onEdit={() => {
            setEditingOrder(viewingOrder);
            setViewingOrder(null);
          }}
        />
      )}

      {deletingOrder && (
        <ConfirmModal
          title="Delete Job Order"
          message={`Are you sure you want to delete job order "${deletingOrder.order_number}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeletingOrder(null)}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
