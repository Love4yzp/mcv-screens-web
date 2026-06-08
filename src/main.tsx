import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import { EpaperBadge, EpaperMemo, EpaperHeartbeat, EpaperAway } from './routes/epaper/Epaper'
import { Indicator } from './routes/indicator/Indicator'
import { OpsCenter } from './routes/ops/OpsCenter'
import Dashboard from './routes/dashboard/Dashboard'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* e-paper: 每个模式一个独立 URL，Puppeteer 直接截图 */}
        <Route path="/epaper/badge" element={<EpaperBadge />} />
        <Route path="/epaper/memo" element={<EpaperMemo />} />
        <Route path="/epaper/heartbeat" element={<EpaperHeartbeat />} />
        <Route path="/epaper/away" element={<EpaperAway />} />
        <Route path="/epaper" element={<Navigate to="/epaper/badge" replace />} />

        <Route path="/indicator" element={<Indicator />} />
        <Route path="/ops" element={<OpsCenter />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
