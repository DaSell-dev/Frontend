import { Route, Routes } from 'react-router'
import { ListingDetailPage } from './pages/ListingDetailPage'
import { ListingListPage } from './pages/ListingListPage'
import { EmptyMessage } from './shared/StatusMessage'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<ListingListPage />} />
      <Route path="/listings/:id" element={<ListingDetailPage />} />
      <Route path="*" element={<EmptyMessage title="없는 화면" />} />
    </Routes>
  )
}
