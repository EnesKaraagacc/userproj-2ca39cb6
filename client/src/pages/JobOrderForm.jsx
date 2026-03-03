import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Loader } from 'lucide-react';

function JobOrderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    status: 'pending',
    priority: 'medium',
    assigned_to: '',
    due_date: '',
    estimated_cost: '',
    actual_cost: '',
    notes: '',
    status_note: ''
  });

  const [originalStatus, setOriginalStatus] = useState('pending');

  useEffect(() => {
    if (isEditing) {
      fetchJobOrder();
    }
  }, [id]);

  const fetchJobOrder = async () => {
    try {
      const response = await fetch(`/api/job-orders/${id}`);
      if (!response.ok) {
        navigate('/job-orders');
        return;
      }
      const data = await response.json();
      setFormData({
        ...data,
        due_date: data.due_date ? data.due_date.split('T')[0] : '',
        estimated_cost: data.estimated_cost || '',
        actual_cost: data.actual_cost || '',
        status_note: ''
      });
      setOriginalStatus(data.status);
    } catch (error) {
      console.error('Failed to fetch job order:', error);
      navigate('/job-orders');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.customer_name.trim()) newErrors.customer_name = 'Customer name is required';
    if (formData.customer_email && !/\S+@\S+\.\S+/.test(formData.customer_email)) {
      newErrors.customer_email = 'Invalid email address';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const url = isEditing ? `/api/job-orders/${id}` : '/api/job-orders';
      const method = isEditing ? 'PUT' : 'POST';

      const submitData = {
        ...formData,
        estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : null,
        actual_cost: formData.actual_cost ? parseFloat(formData.actual_cost) : null
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save job order');
      }

      const data = await response.json();
      navigate(`/job-orders/${data.id}`);
    } catch (error) {
      console.error('Failed to save job order:', error);
      setErrors({ submit: error.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to={isEditing ? `/job-orders/${id}` : '/job-orders'}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Job Order' : 'New Job Order'}
          </h1>
          <p className="text-gray-500 mt-1">
            {isEditing ? 'Update job order details' : 'Create a new job order'}
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {errors.submit && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {errors.submit}
          </div>
        )}

        {/* Basic Information */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`input-field ${errors.title ? 'border-red-500' : ''}`}
                placeholder="Enter job order title"
              />
              {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                rows={4}
                className="input-field"
                placeholder="Describe the job order details"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="select-field"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="select-field"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {isEditing && formData.status !== originalStatus && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status Change Note
                </label>
                <input
                  type="text"
                  name="status_note"
                  value={formData.status_note}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Optional note about the status change"
                />
              </div>
            )}
          </div>
        </div>

        {/* Customer Information */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Customer Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                className={`input-field ${errors.customer_name ? 'border-red-500' : ''}`}
                placeholder="Enter customer name"
              />
              {errors.customer_name && <p className="text-red-500 text-sm mt-1">{errors.customer_name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="customer_email"
                value={formData.customer_email || ''}
                onChange={handleChange}
                className={`input-field ${errors.customer_email ? 'border-red-500' : ''}`}
                placeholder="customer@example.com"
              />
              {errors.customer_email && <p className="text-red-500 text-sm mt-1">{errors.customer_email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                name="customer_phone"
                value={formData.customer_phone || ''}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </div>

        {/* Assignment & Schedule */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment & Schedule</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label>
              <input
                type="text"
                name="assigned_to"
                value={formData.assigned_to || ''}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter assignee name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
              <input
                type="date"
                name="due_date"
                value={formData.due_date || ''}
                onChange={handleChange}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Cost Information */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Cost Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Cost</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  name="estimated_cost"
                  value={formData.estimated_cost}
                  onChange={handleChange}
                  className="input-field pl-8"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Actual Cost</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                <input
                  type="number"
                  name="actual_cost"
                  value={formData.actual_cost}
                  onChange={handleChange}
                  className="input-field pl-8"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Additional Notes</h2>
          <textarea
            name="notes"
            value={formData.notes || ''}
            onChange={handleChange}
            rows={4}
            className="input-field"
            placeholder="Any additional notes or comments"
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Link
            to={isEditing ? `/job-orders/${id}` : '/job-orders'}
            className="btn-secondary"
          >
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn-primary inline-flex items-center gap-2">
            {saving ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                {isEditing ? 'Update Job Order' : 'Create Job Order'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default JobOrderForm;
