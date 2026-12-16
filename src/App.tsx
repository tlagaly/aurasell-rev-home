import { Route, Routes } from 'react-router-dom'
import { Cover } from './features/cover/Cover'
import { Prototype } from './features/Prototype'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Cover />} />
      <Route path="/prototype" element={<Prototype />} />
      <Route path="*" element={<Cover />} />
    </Routes>
  )
}
