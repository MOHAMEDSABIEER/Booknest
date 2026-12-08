

import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { useSelector } from 'react-redux';

import Login from './components/Login.jsx';
import Navbar from './components/layout/Navbar.jsx';
import NotificationStack from './components/NotificationStack.jsx';

import Dashboard from './components/dashboard/Dashboard.jsx';
import LibraryBookList from './components/libraryBook/LibraryBookList.jsx';
import BookIssueRecordList from './components/bookIssueRecord/BookIssueRecordList.jsx';
import BookHoldRequestList from './components/bookHoldRequest/BookHoldRequestList.jsx';
import FinePaymentList from './components/finePayment/FinePaymentList.jsx';

function ProtectedRoute({ children }) {
  const { token } = useSelector((s) => s.auth);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppShell({ children }) {
  return (
    <>
      <Navbar />
      <NotificationStack />
      {children}
    </>
  );
}

export default function App() {
  const { token } = useSelector((s) => s.auth);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={token ? <Navigate to="/" replace /> : <Login />}
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell>
                <Dashboard />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/catalogue"
          element={
            <ProtectedRoute>
              <AppShell>
                <LibraryBookList />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/circulation"
          element={
            <ProtectedRoute>
              <AppShell>
                <BookIssueRecordList />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/holds"
          element={
            <ProtectedRoute>
              <AppShell>
                <BookHoldRequestList />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route
          path="/fines"
          element={
            <ProtectedRoute>
              <AppShell>
                <FinePaymentList />
              </AppShell>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
