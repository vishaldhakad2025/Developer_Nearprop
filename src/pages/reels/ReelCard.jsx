import React, { useState } from 'react';
import { likeReel, shareReel, commentOnReel } from '../../redux/slices/reelSlice';
import './Reels.css';

const ReelCard = ({ reel, token }) => {
    const [comment, setComment] = useState('');

    const handleLike = () => likeReel({ reelId: reel.id, token });
    const handleShare = () => shareReel({ reelId: reel.id, token });
    const handleComment = () => {
        if (comment.trim()) {
            commentOnReel({ reelId: reel.id, comment, token });
            setComment('');
        }
    };

    return (
        <div className="reel-card">
            <video src={reel.videoUrl} controls className="reel-video" />
            <h3>{reel.title}</h3>
            <p className="property-id">Property ID: {reel.propertyId}</p>
            <div className="reel-actions">
                <button onClick={handleLike}>Like</button>
                <button onClick={handleShare}>Share</button>
            </div>
            <div className="comment-box">
                <input
                    type="text"
                    value={comment}
                    placeholder="Add a comment..."
                    onChange={(e) => setComment(e.target.value)}
                />
                <button onClick={handleComment}>Send</button>
            </div>
        </div>
    );
};

export default ReelCard;