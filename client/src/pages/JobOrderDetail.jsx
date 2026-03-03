import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Edit, Trash2, User, Mail, Phone, Calendar, 
  DollarSign, Clock, CheckCircle, AlertCircle, XCircle, History 
} from 'lucide-react';

function JobOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [jobOrder, setJobOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    fetchJobOrder();
  }, [id]);

  const fetchJobOrder = async () => {
    try {
      const response = await fetch(`/api/job-orders/${id}`);
      if (!response.ok) {
        navigate('/job-orders');
        return;
      }
      const data = await response.json();
      setJobOrder(data);
    } catch (error) {
      console.error('Failed to fetch job order:', error);
      navigate('/job-orders');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await fetch(`/api/job-orders/${id}`, { method: 'DELETE' });
      navigate('/job-orders');
    } catch (error) {
      console.error('Failed to delete job order:', error);
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: Clock,
      in_progress: AlertCircle,
      completed: CheckCircle,
      cancelled: XCircle
    };
    return icons[status] || Clock;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'text-yellow-600 bg-yellow-100',
      in_progress: 'text-purple-600 bg-purple-100',
      completed: 'text-green-600 bg-green-100',
      cancelled: 'text-red-600 bg-red-100'
    };
    return colors[status] || 'text-gray-600 bg-gray-100';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'text-red-600 bg-red-100',
      medium: 'text-yellow-600 bg-yellow-100',
      low: 'text-gray-600 bg-gray-100'
    };
    return colors[priority] || 'text-gray-600 bg-gray-100';
  };

  const formatStatus = (status) => {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!jobOrder) {
    return null;
  }

  const StatusIcon = getStatusIcon(jobOrder.status);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link
            to="/job-orders"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors mt-1"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{jobOrder.title}</h1>
            <div className="flex items-center gap-3 mt-2">
              <span className={`status-badge ${getStatusColor(jobOrder.status)} flex items-center gap-1`}>
                <StatusIcon className="w-3.5 h-3.5" />
                {formatStatus(jobOrder.status)}
              </span>
              <span className={`status-badge ${getPriorityColor(jobOrder.priority)}`}>
                {jobOrder.priority.charAt(0).toUpperCase() + jobOrder.priority.slice(1)} Priority
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-11 sm:ml-0">
          <Link to={`/job-orders/${id}/edit`} className="btn-secondary inline-flex items-center gap-2">
            <Edit className="w-4 h-4" />
            Edit
          </Link>
          <button
            onClick={() => setDeleteModalOpen(true)}
            className="btn-danger inline-flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {jobOrder.description && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Description</h2>
              <p className="text-gray-600 whitespace-pre-wrap">{jobOrder.description}</p>
            </div>
          )}

          {/* Customer Information */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="font-medium text-gray-900">{jobOrder.customer_name}</p>
                </div>
              </div>
              {jobOrder.customer_email && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Mail className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <a href={`mailto:${jobOrder.customer_email}`} className="font-medium text-blue-600 hover:text-blue-700">
                      {jobOrder.customer_email}
                    </a>
                  </div>
                </div>
              )}
              {jobOrder.customer_phone && (
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Phone className="w-5 h-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <a href={`tel:${jobOrder.customer_phone}`} className="font-medium text-blue-600 hover:text-blue-700">
                      {jobOrder.customer_phone}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Status History */}
          {jobOrder.status_history && jobOrder.status_history.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <History className="w-5 h-5" />
                Status History
              </h2>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                <div className="space-y-4">
                  {jobOrder.status_history.map((history, index) => {
                    const HistoryIcon = getStatusIcon(history.status);
                    return (
                      <div key={history.id} className="relative flex items-start gap-4 pl-8">
                        <div className={`absolute left-2 p-1 rounded-full ${getStatusColor(history.status)}`}>
                          <HistoryIcon className="w-3 h-3" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-4">
                            <span className="font-medium text-gray-900">
                              {formatStatus(history.status)}
                            </span>
                            <span className="text-sm text-gray-500 whitespace-nowrap">
                              {formatDateTime(history.created_at)}
                            </span>
                          </div>
                          {history.notes && (
                            <p className="text-sm text-gray-600 mt-1">{history.notes}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {jobOrder.notes && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Notes</h2>
              <p className="text-gray-600 whitespace-pre-wrap">{jobOrder.notes}</p>
            </div>
          )}
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Assignment */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Assigned To</p>
                <p className="font-medium text-gray-900">{jobOrder.assigned_to || 'Unassigned'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Due Date</p>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <p className="font-medium text-gray-900">{formatDate(jobOrder.due_date)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Cost Information */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Cost Information</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Estimated Cost</p>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-400" />
                  <p className="font-medium text-gray-900">
                    {jobOrder.estimated_cost ? `$${parseFloat(jobOrder.estimated_cost).toFixed(2)}` : '-'}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500">Actual Cost</p>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-400" />
                  <p className="font-medium text-gray-900">
                    {jobOrder.actual_cost ? `$${parseFloat(jobOrder.actual_cost).toFixed(2)}` : '-'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Timestamps</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="font-medium text-gray-900">{formatDateTime(jobOrder.created_at)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Last Updated</p>
                <p className="font-medium text-gray-900">{formatDateTime(jobOrder.updated_at)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Job Order</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete "{jobOrder.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteModalOpen(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button onClick={handleDelete} className="btn-danger">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobOrderDetail;
