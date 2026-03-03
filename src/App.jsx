import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import JobOrderList from './pages/JobOrderList'
import JobOrderDetail from './pages/JobOrderDetail'
import JobOrderForm from './pages/JobOrderForm'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<JobOrderList />} />
        <Route path="/job-orders/new" element={<JobOrderForm />} />
        <Route path="/job-orders/:id" element={<JobOrderDetail />} />
        <Route path="/job-orders/:id/edit" element={<JobOrderForm />} />
      </Routes>
    </Layout>
  )
}

export default App
