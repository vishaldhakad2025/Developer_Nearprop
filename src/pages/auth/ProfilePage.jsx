import React, { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../../redux/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { Avatar, Button, TextField, Typography, Chip, Modal, Box } from "@mui/material";
import gsap from "gsap";
import "./Developer.css";
import { FaArrowLeft, FaEdit } from "react-icons/fa";

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector((state) => state.auth);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [formValues, setFormValues] = useState({});
  const containerRef = useRef(null);

  useEffect(() => {
    dispatch(fetchUserProfile());
  }, [dispatch]);

  useEffect(() => {
    gsap.fromTo(containerRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1 });
  }, [user]);

  useEffect(() => {
    if (user) setFormValues(user);
  }, [user]);

  if (loading || !user) {
    return <div className="profile__loading">Loading...</div>;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    console.log("Updated Profile:", formValues);
    setIsEditOpen(false);
  };

  return (
    <div className="profile__wrapper">
      <div className="profile__header">
        <Button
          startIcon={<FaArrowLeft />}
          variant="outlined"
          size="small"
          onClick={() => navigate(-1)}
        >
          Back
        </Button>
        <Typography variant="h5" className="profile__title">
          Developer Profile
        </Typography>
      </div>

      <div className="profile__card" ref={containerRef}>
        <div className="profile__avatar">
          <Avatar src={user.profileImageUrl} alt={user.name} sx={{ width: 100, height: 100 }} />
        </div>
        <div className="profile__info">
          <Typography variant="subtitle1"><strong>Full Name:</strong> {user.name}</Typography>
          <Typography variant="body2"><strong>Email:</strong> {user.email}</Typography>
          <Typography variant="body2"><strong>Mobile:</strong> {user.mobileNumber}</Typography>
          <Typography variant="body2"><strong>Username:</strong> {user.username}</Typography>
          <Typography variant="body2"><strong>Phone:</strong> {user.phoneNumber}</Typography>
          <Typography variant="body2"><strong>Roles:</strong> {user.roles?.map((role, i) => (
            <Chip key={i} label={role} size="small" color="primary" style={{ marginRight: 4 }} />
          ))}</Typography>
          <Typography variant="body2">
            <strong>Following:</strong>
            <Chip
              label={user.following ? "Following" : "Not Following"}
              color={user.following ? "success" : "error"}
              size="small"
              style={{ marginLeft: 8 }}
            />
          </Typography>
          <Button
            variant="contained"
            startIcon={<FaEdit />}
            className="profile__edit-btn"
            onClick={() => setIsEditOpen(true)}
          >
            Edit Profile
          </Button>
        </div>
      </div>

      <Modal open={isEditOpen} onClose={() => setIsEditOpen(false)}>
        <Box className="profile__modal">
          <Typography variant="h6" gutterBottom>Edit Profile</Typography>
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
            <TextField
              fullWidth
              name="name"
              label="Full Name"
              value={formValues.name || ""}
              onChange={handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              name="email"
              label="Email"
              value={formValues.email || ""}
              onChange={handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              name="mobileNumber"
              label="Mobile Number"
              value={formValues.mobileNumber || ""}
              onChange={handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              name="username"
              label="Username"
              value={formValues.username || ""}
              onChange={handleInputChange}
              margin="normal"
            />
            <TextField
              fullWidth
              name="phoneNumber"
              label="Phone Number"
              value={formValues.phoneNumber || ""}
              onChange={handleInputChange}
              margin="normal"
            />
            <div className="profile__modal-actions">
              <Button variant="contained" type="submit">Save</Button>
              <Button variant="text" onClick={() => setIsEditOpen(false)}>Cancel</Button>
            </div>
          </form>
        </Box>
      </Modal>
    </div>
  );
};

export default ProfilePage;
