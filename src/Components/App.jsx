import 'bootstrap/dist/css/bootstrap.min.css';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './redux/store'; // ✅ Ensure this path matches your file structure

import Header from './Components/Header';
import Footer from './Components/Footer';
import Landing from './Components/Landing';
import Project from './Components/Project';
import ChatPanel from './Components/ChatPanel';
import Schedule from './Components/Schedule';
import UserDetails from './Components/UserDetails';
import FeedPage from './Components/FeedPage';
import AddReel from './Components/AddReel';
import ReelList from './Components/ReelList';
import Property from './Components/PropertyManagement';
import AddPropertyForm from './Components/AddPropertyForm';
import SellerProfile from './Components/SellerProfile';
import Banner from './Components/Banner';
import RazorpayButton from './Components/RazorpayButton';
import PropertyDetails from './Components/PropertyDetails';
import Login from './Components/Login';

import CouponValidator from './Components/CouponValidator';
import VisitSchedule from './Components/VisitSchedule';

import SubscriptionManagement from './Components/SubscriptionManagement';
import OtpVerify from './Components/OtpVerify';
// import SavedReelsPage from './Components/SavedReelsPage';



const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/" />;
};

function AppContent() {
  const location = useLocation();
  const hideHeaderFooter = location.pathname === '/';

  return (
    <div className="app-container">
      {!hideHeaderFooter && <Header />}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Login />} />

          <Route path="/landing" element={<ProtectedRoute><Landing /></ProtectedRoute>} />
          <Route path="/project" element={<ProtectedRoute><Project /></ProtectedRoute>} />
          <Route path="/chatpanel" element={<ProtectedRoute><ChatPanel /></ProtectedRoute>} />
          <Route path="/schedule" element={<ProtectedRoute><Schedule /></ProtectedRoute>} />
          <Route path="/userdetails" element={<ProtectedRoute><UserDetails /></ProtectedRoute>} />
          <Route path="/feedpage" element={<ProtectedRoute><FeedPage /></ProtectedRoute>} />
          <Route path="/add-reel" element={<ProtectedRoute><AddReel /></ProtectedRoute>} />
          <Route path="/reellist" element={<ProtectedRoute><ReelList /></ProtectedRoute>} />
          <Route path="/property" element={<ProtectedRoute><Property /></ProtectedRoute>} />
          <Route path="/add-property" element={<ProtectedRoute><AddPropertyForm /></ProtectedRoute>} />
          <Route path="/sellerprofile" element={<ProtectedRoute><SellerProfile /></ProtectedRoute>} />
          <Route path="/banner" element={<ProtectedRoute><Banner /></ProtectedRoute>} />
          <Route path="/razorpaybutton" element={<ProtectedRoute><RazorpayButton /></ProtectedRoute>} />
          <Route path="/property/:id" element={<ProtectedRoute><PropertyDetails /></ProtectedRoute>} />

          <Route path="/couponvalidator" element={<ProtectedRoute><CouponValidator /></ProtectedRoute>} />
          <Route path="/SubscriptionManagement" element={<ProtectedRoute><SubscriptionManagement /></ProtectedRoute>} />
          <Route path="/VisitSchedule" element={<ProtectedRoute><VisitSchedule /></ProtectedRoute>} />
          {/* <Route path="/saved-reels" element={<ProtectedRoute><SavedReelsPage /></ProtectedRoute>} /> */}
<Route path="/verify-otp" element={<ProtectedRoute><OtpVerify
 /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      {!hideHeaderFooter && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Provider store={store}> {/* ✅ Redux Provider wrapping everything */}
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  );
}

export default App;
