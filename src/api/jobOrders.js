const API_BASE = '/api';

export async function fetchJobOrders(filters = {}) {
  const params = new URLSearchParams();
  
  if (filters.status) params.append('status', filters.status);
  if (filters.priority) params.append('priority', filters.priority);
  if (filters.search) params.append('search', filters.search);
  if (filters.followed) params.append('followed', filters.followed);
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

  const response = await fetch(`${API_BASE}/job-orders?${params}`);
  if (!response.ok) throw new Error('Failed to fetch job orders');
  return response.json();
}

export async function fetchJobOrder(id) {
  const response = await fetch(`${API_BASE}/job-orders/${id}`);
  if (!response.ok) throw new Error('Failed to fetch job order');
  return response.json();
}

export async function createJobOrder(data) {
  const response = await fetch(`${API_BASE}/job-orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create job order');
  }
  return response.json();
}

export async function updateJobOrder(id, data) {
  const response = await fetch(`${API_BASE}/job-orders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update job order');
  }
  return response.json();
}

export async function deleteJobOrder(id) {
  const response = await fetch(`${API_BASE}/job-orders/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to delete job order');
  return response.json();
}

export async function followJobOrder(id) {
  const response = await fetch(`${API_BASE}/job-orders/${id}/follow`, {
    method: 'POST'
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to follow job order');
  }
  return response.json();
}

export async function unfollowJobOrder(id) {
  const response = await fetch(`${API_BASE}/job-orders/${id}/follow`, {
    method: 'DELETE'
  });
  if (!response.ok) throw new Error('Failed to unfollow job order');
  return response.json();
}

export async function fetchStats() {
  const response = await fetch(`${API_BASE}/stats`);
  if (!response.ok) throw new Error('Failed to fetch stats');
  return response.json();
}
