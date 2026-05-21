import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Header from './Components/Header';
import Footer from './Components/Footer';

import DashboardOverview from './Components/DashboardOverview';
import PropertyManagement from './Components/PropertyManagement';
import BulkListingPage from './Components/BulkListingPage';
import DeveloperProfile from './Components/DeveloperProfile';
import Project from './Components/Project';
import InquiryList from './Components/InquiryList';
import Banner from './Components/Banner';
import PropertyDetails from './Components/PropertyDetails';
import SubscriptionManagement from './Components/SubscriptionManagement';
import VisitSchedule from './Components/VisitSchedule';

import Login from './pages/auth/Login';
import OtpVerify from './pages/auth/OtpVerify';
import ProfilePage from './pages/auth/ProfilePage';
import ChatPanel from './pages/chat/ChatPanel';
import FeedPage from './pages/reels/FeedPage';
import ReelsPage from './pages/reels/ReelsPage';
import NotFound from './feature/NotFound';

function App() {
  const location = useLocation();

  // Hide header/footer on login and OTP pages
  const hideHeaderFooter = location.pathname === '/' || location.pathname === '/verify-otp';

  return (
    <div className="page-wrapper">
      {!hideHeaderFooter && <Header />}

      <main className="content">
        <Routes>
          {/* Auth Pages */}
          <Route path="/" element={<Login />} />
          <Route path="/verify-otp" element={<OtpVerify />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* Main Pages */}
          <Route path="/dashboard" element={<DashboardOverview />} />
          <Route path="/property" element={<PropertyManagement />} />
          <Route path="/property/:id" element={<PropertyDetails />} />
          <Route path="/bulklistingpage" element={<BulkListingPage />} />
          <Route path="/developerprofile" element={<DeveloperProfile />} />
          <Route path="/project" element={<Project />} />
          <Route path="/inquirylist" element={<InquiryList />} />
          <Route path="/banner" element={<Banner />} />
          <Route path="/SubscriptionManagement" element={<SubscriptionManagement />} />
          <Route path="/VisitSchedule" element={<VisitSchedule />} />
          <Route path="/chatpanel" element={<ChatPanel />} />
          <Route path="/feedpage" element={<FeedPage />} />
          <Route path="/reel" element={<ReelsPage />} />

          {/* Catch-all 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {!hideHeaderFooter && <Footer />}
    </div>
  );
}

export default App;
