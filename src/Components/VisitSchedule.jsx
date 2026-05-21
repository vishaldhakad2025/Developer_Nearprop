import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyVisits, fetchPropertyVisits, updateVisitStatus, deleteVisit } from '../redux/slices/visitSlice';
import { initWebSocket, closeWebSocket } from '../Components/websocketService';
import './VisitSchedule.css';
import { FaTimes } from 'react-icons/fa';

const VisitSchedule = () => {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const userName = useSelector((state) => state.auth.user?.name || 'Unknown');
  const { myVisits, propertyVisits, loading, error } = useSelector((state) => state.visits);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const pendingActions = useRef(new Set());

  useEffect(() => {
    if (token) {
      dispatch(fetchMyVisits({ token }));
      dispatch(fetchPropertyVisits({ token }));
    }

    let cleanupWebSocket = () => { };
    if (token) {
      cleanupWebSocket = initWebSocket(token, dispatch, (payload) => {
        if (payload.id && payload.status && !payload.updatedBy?.includes(userName)) {
          setNotifications((prev) => [
            ...prev,
            { id: Date.now(), message: `Visit ${payload.id} ${payload.status.toLowerCase()} by ${payload.updatedBy || 'Seller'}` },
          ]);
          setTimeout(() => {
            setNotifications((prev) => prev.filter((n) => n.id !== Date.now()));
          }, 5000);
        }
      }, true);
    }

    return () => {
      console.log('Cleaning up WebSocket in VisitSchedule');
      cleanupWebSocket();
      closeWebSocket();
    };
  }, [dispatch, token, userName]);

  const handleStatusChange = (id, status) => {
    if (pendingActions.current.has(`${id}-${status}`)) {
      console.log(`Action already pending for visit ${id}: ${status}`);
      return;
    }
    pendingActions.current.add(`${id}-${status}`);
    dispatch(updateVisitStatus({ id, status, token, userName }))
      .finally(() => pendingActions.current.delete(`${id}-${status}`));
  };


  const handleRefresh = () => {
    if (token) {
      dispatch(fetchMyVisits({ token }));
      dispatch(fetchPropertyVisits({ token }));
      console.log('Manually refreshed visits');
    }
  };

  const getStatusDisplay = (status, updatedBy) => {
    switch (status) {
      case 'PENDING':
        return 'Awaiting Seller Confirmation';
      case 'CONFIRMED':
        return `Confirmed by ${updatedBy || 'Seller'}`;
      case 'CANCELLED':
        return `Cancelled by ${updatedBy || 'Seller'}`;
      default:
        return status;
    }
  };

  const renderVisitCard = (visit, isPropertyVisit = false) => (
    <div key={visit.id} className={`visit-card ${visit.status.toLowerCase()}`}>
      <img
        src={visit.property.imageUrls?.[0] || '/assets/default-property.png'}
        alt="Property"
        className="property-thumb"
        onError={() => console.log(`Image load failed for visit ${visit.id}`)}
      />
      <div className="visit-info">
        <h3>{visit.property.title || 'Untitled Property'}</h3>
        <p><strong>Scheduled:</strong> {new Date(visit.scheduledTime).toLocaleString()}</p>
        <p className={`status-${visit.status.toLowerCase()}`}>
          <strong>Status:</strong> {getStatusDisplay(visit.status, visit.updatedBy)}
        </p>
        {isPropertyVisit && (
          <p><strong>Visitor:</strong> {visit.user?.name || 'N/A'}</p>
        )}
        <div className="button-group">
          {isPropertyVisit && visit.status === 'PENDING' && (
            <>
              <button onClick={() => handleStatusChange(visit.id, 'CONFIRMED')}>Confirm</button>
              <button onClick={() => handleStatusChange(visit.id, 'CANCELLED')}>Cancel</button>
            </>
          )}

          <button onClick={() => setSelectedVisit(visit)}>View Details</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="visit-schedule">
      {/* <div className="notifications">
        {notifications.map((notification) => (
          <div key={notification.id} className="notification">
            {notification.message}
          </div>
        ))}
      </div> */}

      <div className="section">
        <div className="section-header">
          <h2>Visits Scheduled on My Properties</h2>
          <button className="refresh-button" onClick={handleRefresh}>Refresh</button>
        </div>
        {loading && <p>Loading visits...</p>}
        {error && <p className="error">Error: {typeof error === 'object' ? JSON.stringify(error) : error}</p>}
        {propertyVisits.length === 0 ? (
          <p>No visits scheduled on your properties.</p>
        ) : (
          propertyVisits.map((visit) => renderVisitCard(visit, true))
        )}
      </div>

      {/* <div className="section">
        <div className="section-header">
          <h2>Visits Scheduled by Me</h2>
          <button className="refresh-button" onClick={handleRefresh}>Refresh</button>
        </div>
        {myVisits.length === 0 ? (
          <p>No visits scheduled by you.</p>
        ) : (
          myVisits.map((visit) => renderVisitCard(visit, false))
        )}
      </div> */}

      {selectedVisit && (
        <div className="modal-backdrop" onClick={() => setSelectedVisit(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
  {/* <button className='btn btn-danger' onClick={() => setSelectedVisit(null)}><FaTimes /></button> */}
            {/* Property Type */}
            <h2>
              {selectedVisit.property.type
                ? <span className="property-type">{selectedVisit.property.type.replaceAll('_', ' ')}</span>
                : "Property"}
              {" - "}{selectedVisit.property.title || "Untitled"}
            </h2>

            {/* Description */}
            <p><strong>Description:</strong> {selectedVisit.property.description || "N/A"}</p>

            {/* Address */}
            <p>
              <strong>Address:</strong>{" "}
              {selectedVisit.property.address || "N/A"}, {selectedVisit.property.city || "N/A"},{" "}
              {selectedVisit.property.state || "N/A"} - {selectedVisit.property.pincode || "N/A"}
            </p>

            {/* Price */}
            <p><strong>Price:</strong> ₹{(selectedVisit.property.price || 0).toLocaleString()}</p>

            {/* Area */}
            <p><strong>Area:</strong> {selectedVisit.property.area ? `${selectedVisit.property.area} sqft` : "N/A"}</p>

            {/* Bedrooms & Bathrooms → Only for residential */}
            {["APARTMENT", "MULTI_FAMILY_HOME", "SINGLE_FAMILY_HOME", "STUDIO", "VILLA", "HOUSE"].includes(selectedVisit.property.type) && (
              <p>
                <strong>Bedrooms:</strong> {selectedVisit.property.bedrooms || "N/A"},{" "}
                <strong>Bathrooms:</strong> {selectedVisit.property.bathrooms || "N/A"}
              </p>
            )}

            {/* Visit Info */}
            <p><strong>Visit Scheduled:</strong> {new Date(selectedVisit.scheduledTime).toLocaleString()}</p>
            <p><strong>Visitor Name:</strong> {selectedVisit.user?.name || "N/A"}</p>

            {/* Status */}
            <p className={`status-${selectedVisit.status.toLowerCase()}`}>
              <strong>Status:</strong> {getStatusDisplay(selectedVisit.status, selectedVisit.updatedBy)}
            </p>

            {/* Notes → Highlight */}
            {selectedVisit.notes && (
              <p className="highlight-notes"><strong>Notes:</strong> {selectedVisit.notes}</p>
            )}

            {/* Images */}
            <div className="modal-images">
              {(selectedVisit.property.imageUrls || []).map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Property image ${i + 1}`}
                  onError={() => console.log(`Modal image ${i} failed for visit ${selectedVisit.id}`)}
                />
              ))}
            </div>

            <button onClick={() => setSelectedVisit(null)}>Close</button>
          </div>
        </div>
      )}

    </div>
  );
};

export default VisitSchedule;