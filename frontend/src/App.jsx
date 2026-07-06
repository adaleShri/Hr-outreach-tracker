import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import EntryModal from './components/EntryModal';
import Dashboard from './pages/Dashboard';
import Entries from './pages/Entries';
import FollowUps from './pages/FollowUps';
import Analytics from './pages/Analytics';
import { outreachApi } from './utils/api';
import toast from 'react-hot-toast';

export default function App() {
  const [newEntryOpen, setNewEntryOpen] = useState(false);

  async function handleNewEntry(form) {
    await outreachApi.create(form);
    toast.success('Contact logged successfully');
    setNewEntryOpen(false);
    window.location.reload();
  }

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar onNewEntry={() => setNewEntryOpen(true)} />
        <main className="main-content">
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/entries"   element={<Entries />} />
            <Route path="/followups" element={<FollowUps />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </main>
      </div>
      <EntryModal
        open={newEntryOpen}
        onClose={() => setNewEntryOpen(false)}
        onSave={handleNewEntry}
        initial={null}
      />
      <Toaster position="bottom-right" toastOptions={{ style: { fontSize: '14px', borderRadius: '10px' } }} />
    </BrowserRouter>
  );
}
