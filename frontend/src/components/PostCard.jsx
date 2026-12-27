import React from "react";
import { useState } from "react";
import { Heart, MessageCircle, Send, MoreHorizontal } from "lucide-react";
import Avatar from "./Avatar";
import { useAuth } from "../context/AuthContext";
import api from "../api";

const timeAgo = (date) => {
  const seconds = Math.max(
    1,
    Math.floor((Date.now() - new Date(date).getTime()) / 1000),
  );
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
};

export default function PostCard({ post, onUpdate }) {
  const { user } = useAuth();
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(false);
  const [busy, setBusy] = useState(false);
  const liked = Boolean(
    user && post.likes?.some((id) => String(id) === String(user.id)),
  );
  const likes = post.likes?.length || 0;
  const comments = post.comments || [];

  const toggleLike = async () => {
    if (!user || busy) return;
    setBusy(true);
    const previous = post;
    onUpdate({
      ...post,
      likes: liked
        ? post.likes.filter((id) => String(id) !== String(user.id))
        : [...(post.likes || []), user.id],
    });
    try {
      await api.post(`/posts/${post._id}/like`);
    } catch {
      onUpdate(previous);
    } finally {
      setBusy(false);
    }
  };

  const addComment = async (event) => {
    event.preventDefault();
    if (!comment.trim() || !user) return;
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, {
        text: comment.trim(),
      });
      onUpdate({ ...post, comments: [...comments, data] });
      setComment("");
      setShowComments(true);
    } catch (error) {
      window.alert(error.response?.data?.message || "Could not add comment.");
    }
  };

  return (
    <article className="post-card">
      <div className="post-head">
        <div className="post-author">
          <Avatar name={post.username} />
          <div>
            <strong>{post.username}</strong>
            <span>{timeAgo(post.createdAt)}</span>
          </div>
        </div>
        <button
          className="icon-button muted-icon"
          aria-label="More post options"
        >
          <MoreHorizontal size={21} />
        </button>
      </div>
      {post.text && <p className="post-copy">{post.text}</p>}
      {post.imageUrl && (
        <div className="post-image-wrap">
          <img
            className="post-image"
            src={post.imageUrl}
            alt={`Post by ${post.username}`}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      )}
      <div className="post-stats">
        <span>
          <span className="mini-heart">
            <Heart size={12} fill="currentColor" />
          </span>
          {likes} {likes === 1 ? "like" : "likes"}
        </span>
        <button onClick={() => setShowComments((v) => !v)}>
          {comments.length} {comments.length === 1 ? "comment" : "comments"}
        </button>
      </div>
      <div className="post-actions">
        <button
          className={liked ? "post-action liked" : "post-action"}
          onClick={toggleLike}
          disabled={!user || busy}
        >
          <Heart size={19} fill={liked ? "currentColor" : "none"} />
          <span>{liked ? "Liked" : "Like"}</span>
        </button>
        <button
          className="post-action"
          onClick={() => setShowComments((v) => !v)}
        >
          <MessageCircle size={19} />
          <span>Comment</span>
        </button>
      </div>
      {showComments && (
        <div className="comments-area">
          {comments.map((item, index) => (
            <div className="comment-row" key={item._id || index}>
              <Avatar name={item.username} size="small" />
              <div className="comment-bubble">
                <strong>{item.username}</strong>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
          {user ? (
            <form className="comment-form" onSubmit={addComment}>
              <Avatar name={user.username} size="small" />
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                maxLength="500"
              />
              <button aria-label="Send comment" disabled={!comment.trim()}>
                <Send size={17} />
              </button>
            </form>
          ) : (
            <p className="login-hint">Log in to join the conversation.</p>
          )}
        </div>
      )}
    </article>
  );
}
