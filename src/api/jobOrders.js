const API_BASE = '/api/job-orders';

export async function fetchJobOrders() {
  const response = await fetch(API_BASE);
  if (!response.ok) {
    throw new Error('Failed to fetch job orders');
  }
  return response.json();
}

export async function fetchJobOrder(id) {
  const response = await fetch(`${API_BASE}/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch job order');
  }
  return response.json();
}

export async function createJobOrder(data) {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to create job order');
  }
  return response.json();
}

export async function updateJobOrder(id, data) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error('Failed to update job order');
  }
  return response.json();
}

export async function deleteJobOrder(id) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete job order');
  }
  return response.json();
}

export async function updateJobOrderStatus(id, status, notes) {
  const response = await fetch(`${API_BASE}/${id}/status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status, notes }),
  });
  if (!response.ok) {
    throw new Error('Failed to update status');
  }
  return response.json();
}

export async function fetchStatusHistory(id) {
  const response = await fetch(`${API_BASE}/${id}/history`);
  if (!response.ok) {
    throw new Error('Failed to fetch status history');
  }
  return response.json();
}
