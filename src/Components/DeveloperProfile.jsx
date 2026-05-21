import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import './devProfile.css';
import { fetchUserProfile } from '../redux/slices/authSlice';

// ✅ Import icons
import { Globe, LayoutDashboard, UserCog } from "lucide-react";

const DeveloperProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchUserProfile());
  }, [dispatch]);

  const features = [
    {
      title: 'Bulk Property Listing',
      desc: 'List multiple flats or plots by category with expiry and Aadhaar verification.',
      action: 'Add Property',
      path: '/project',
      role: 'SELLER'
    },
    {
      title: 'Property Management',
      desc: 'Edit or delete properties with admin approval workflow.',
      action: 'View Properties',
      path: '/Property',
      role: 'SELLER'
    },
    {
      title: 'Visit Management',
      desc: 'View and manage customer inquiries with date-wise tracking.',
      action: 'View Inquiries',
      path: '/visits',
      role: 'SELLER'
    },
    {
      title: 'Developer Dashboard',
      desc: 'Track your subscriptions, earnings, and project performance.',
      action: 'View Dashboard',
      path: '/',
      role: 'DEVELOPER'
    }
  ];

  const roleLinks = [
    { role: 'WEBSITE', label: 'NearProp Website', url: 'https://nearprop.in/', icon: <Globe size={18} /> },
    { role: 'SELLER', label: 'Seller Dashboard', url: 'https://sellerdashboard.nearprop.com/', icon: <LayoutDashboard size={18} /> },
    { role: 'ADVISOR', label: 'Property Adviser', url: 'https://propertyadviser.nearprop.com/', icon: <UserCog size={18} /> }
  ];

  if (loading || !user) return <div>Loading...</div>;

  return (
    <div className="dev-main-container">
      {/* Sidebar */}
      <div className="dev-sidebar">
        <img
          src={user.profileImageUrl || 'https://via.placeholder.com/100'}
          alt="Profile"
          className="dev-logo"
        />
        <h2>{user.name}</h2>
        <p>{user.email}</p>

        <div className="badge-group">
          {user.roles?.includes('DEVELOPER') && (
            <span className="badge sub">Developer</span>
          )}
          {user.roles?.includes('SELLER') && (
            <span className="badge sub">Seller</span>
          )}
          <span className="badge verified">Verified</span>
        </div>

        <div className="stats">
          <p><strong>Permanent ID:</strong> {user.permanentId}</p>
          <p><strong>Phone:</strong> {user.phoneNumber}</p>
        </div>

        {/* <button className="edit-profile">Edit Profile</button> */}

        {/* 🔀 Switch Role Redirect Buttons */}
        <div className="switch-role-buttons">
          {roleLinks.map((link, i) => (
            (link.role === 'WEBSITE' || user.roles?.includes(link.role)) && (
              <button
                key={i}
                className="switch-btn"
                onClick={() => window.open(link.url, "_blank", "noopener,noreferrer")}
              >
                <span className="switch-icon">{link.icon}</span>
                {link.label}
              </button>
            )
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="dev-content">
        <h1>Welcome, {user.name?.split(' ')[0]}</h1>
        <h2>Tools & Features for You</h2>
        <div className="features-grid">
          {features
            .filter((f) => user.roles.includes(f.role))
            .map((f, i) => (
              <div className="feature-card" key={i}>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
                <button onClick={() => navigate(f.path)}>{f.action}</button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default DeveloperProfile;
