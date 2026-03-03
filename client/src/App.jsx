import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import JobOrderList from './pages/JobOrderList';
import JobOrderForm from './pages/JobOrderForm';
import JobOrderDetail from './pages/JobOrderDetail';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/job-orders" element={<JobOrderList />} />
          <Route path="/job-orders/new" element={<JobOrderForm />} />
          <Route path="/job-orders/:id" element={<JobOrderDetail />} />
          <Route path="/job-orders/:id/edit" element={<JobOrderForm />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
