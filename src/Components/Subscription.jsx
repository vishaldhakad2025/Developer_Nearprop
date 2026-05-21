import React from 'react';
import './Subscription.css';
import SubscriptionManagement from './SubscriptionManagement';

const Subscription = () => {

  return (
    <div className="subscription-background">
      {/* Overlay for dimming background */}
      <div className="overlay" />
      <SubscriptionManagement />
    </div>
  );
};

export default Subscription;