import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastProvider } from '@/components/ui/ToastContext'
import ToastContainer from '@/components/ui/ToastContainer'
import Navbar from '@/components/layout/Navbar'
import Landing from '@/pages/Landing'
import VaultHall from '@/pages/VaultHall'
import VaultDetail from '@/pages/VaultDetail'
import Docs from '@/pages/Docs'
import WrongNetworkBanner from '@/components/layout/WrongNetworkBanner'

import { Analytics } from '@vercel/analytics/react';

export default function App() {
  return (
    <BrowserRouter>
      <Analytics /> 
      <ToastProvider>
        {/* Navbar 全局固定，所有页面共用 */}
        <Navbar />
        <WrongNetworkBanner />

        <Routes>
          <Route path="/"               element={<Landing />} />
          <Route path="/hall"           element={<VaultHall />} />
          <Route path="/vault/:address" element={<VaultDetail />} />
          <Route path="/docs"           element={<Docs />} />
          <Route path="*"               element={<Navigate to="/" replace />} />
        </Routes>

        {/* Toast 挂载在路由之外，全局可用 */}
        <ToastContainer />
      </ToastProvider>
    </BrowserRouter>
  )
}