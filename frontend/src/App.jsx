import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Clubs from './pages/Clubs';
import ClubDetails from './pages/ClubDetails';
import Events from './pages/Events';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminMembers from './pages/AdminMembers';
import AdminEvents from './pages/AdminEvents';
import SuperAdminUsers from './pages/SuperAdminUsers';
import Analytics from './pages/Analytics';
import Leaderboard from './pages/Leaderboard';
import Certificates from './pages/Certificates';
import VerifyCertificate from './pages/VerifyCertificate';
import Feed from './pages/Feed';
import Notifications from './pages/Notifications';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-dark text-white">
        <Routes>
          {/* Admin Routes — dedicated layout */}
          <Route path="/admin/*" element={
            <ProtectedRoute role="admin">
              <AdminLayout>
                <Routes>
                  <Route path="/" element={<AdminDashboard />} />
                  <Route path="/applications" element={<AdminDashboard />} />
                  <Route path="/members" element={<AdminMembers />} />
                  <Route path="/events" element={<AdminEvents />} />
                  <Route path="/users" element={<SuperAdminUsers />} />
                  <Route path="/analytics" element={<Analytics />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          } />

          {/* Standard Layout */}
          <Route path="*" element={
            <>
              <Navbar />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/clubs" element={<Clubs />} />
                  <Route path="/clubs/:id" element={<ClubDetails />} />
                  <Route path="/events" element={<Events />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/feed" element={<Feed />} />
                  <Route path="/verify" element={<VerifyCertificate />} />
                  <Route path="/certificates" element={<ProtectedRoute><Certificates /></ProtectedRoute>} />
                  <Route path="/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
                </Routes>
              </main>
              <Footer />
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
