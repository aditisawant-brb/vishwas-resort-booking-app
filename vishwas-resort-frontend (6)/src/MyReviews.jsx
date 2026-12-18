import React, { useEffect, useRef, useState } from "react";
import { api, mediaUrl, isVideoPath } from "./api";
import bgImage from "./assets/night_time.jpg";

const MAX_FILE_SIZE_MB = 10;
const MAX_FILES = 6;

export default function MyReviews() {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Selected files + their local object-URL previews for the media picker.
  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaPreviews, setMediaPreviews] = useState([]);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const chosen = Array.from(e.target.files || []);
    if (chosen.length === 0) return;

    const combined = [...mediaFiles, ...chosen].slice(0, MAX_FILES);
    const oversized = combined.find((f) => f.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (oversized) {
      setError(`"${oversized.name}" is over ${MAX_FILE_SIZE_MB}MB. Please choose a smaller file.`);
      e.target.value = "";
      return;
    }

    setError("");
    setMediaFiles(combined);
    setMediaPreviews(combined.map((f) => ({ url: URL.createObjectURL(f), isVideo: f.type.startsWith("video/") })));
    e.target.value = ""; // allow re-selecting the same file later
  };

  const removeMediaAt = (index) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
    setMediaPreviews((prev) => {
      URL.revokeObjectURL(prev[index]?.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  // Clean up any object URLs when the component unmounts.
  useEffect(() => () => mediaPreviews.forEach((p) => URL.revokeObjectURL(p.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api("/api/reviews/my")
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message));

    api("/api/v1/auth/me")
      .then((r) => {
        const data = r?.data || {};
        const combined = [data.firstName, data.lastName].filter(Boolean).join(" ");
        setName(combined);
      })
      .catch(() => {});
  }, []);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!comment.trim()) {
      setError("Please write a comment for your review.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccess("");

    try {
      // FormData (not JSON) so the text fields and the attached files ride
      // together in one multipart/form-data request. api.js automatically
      // skips setting a JSON Content-Type when the body is FormData.
      const formData = new FormData();
      formData.append("name", name);
      formData.append("rating", rating);
      formData.append("review", comment);
      mediaFiles.forEach((file) => formData.append("media", file));

      const newReview = await api("/api/reviews", {
        method: "POST",
        body: formData,
      });

      setSuccess("Thank you! Your review has been submitted and is pending approval.");
      setRating(5);
      setComment("");
      mediaPreviews.forEach((p) => URL.revokeObjectURL(p.url));
      setMediaFiles([]);
      setMediaPreviews([]);
      setReviews((prev) => [newReview, ...prev]);
    } catch (err) {
      setError(err.message || "Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (count) => {
    const totalStars = 5;
    const filledStars = Math.min(Math.max(count, 0), totalStars);
    return "★".repeat(filledStars) + "☆".repeat(totalStars - filledStars);
  };

  return (
    <>
      <main 
        className="my-reviews-page"
        style={{ 
          backgroundImage: `linear-gradient(rgba(10, 10, 10, 0.85), rgba(5, 5, 5, 0.95)), url(${bgImage})` 
        }}
      >
        <div className="content-wrapper">
          <p className="eyebrow">YOUR FEEDBACK <span className="line"></span></p>
          <h1>My Reviews</h1>

          {/* 1. Review Submission Form */}
          <section className="form-container">
            <h3 className="form-title">Share Your Experience</h3>
            <form onSubmit={handleSubmitReview} className="review-form">
              <div className="form-group">
                <label className="label">Your Name</label>
                <input
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                  required
                />
              </div>

              <div className="form-group">
                <label className="label">Rating</label>
                <div className="star-selector-container">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="star-btn"
                      style={{
                        color: star <= rating ? "#dfb76c" : "rgba(255,255,255,0.2)",
                      }}
                    >
                      ★
                    </button>
                  ))}
                  <span className="rating-text">{rating} of 5 Stars</span>
                </div>
              </div>

              <div className="form-group">
                <label className="label">Your Review Comments</label>
                <textarea
                  rows={4}
                  placeholder="Tell us about your stay, the dining, and the resort hospitality..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="textarea-field"
                  required
                />
              </div>

              <div className="form-group">
                <label className="label">Photos &amp; Videos <span style={{ opacity: 0.6, textTransform: "none", letterSpacing: 0 }}>(optional, up to {MAX_FILES})</span></label>

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*, video/*"
                  onChange={handleFileChange}
                  className="file-input"
                  id="review-media-input"
                />
                <label htmlFor="review-media-input" className="file-input-label">
                  📎 Choose photos or videos
                </label>

                {mediaPreviews.length > 0 && (
                  <div className="media-preview-grid">
                    {mediaPreviews.map((p, i) => (
                      <div key={i} className="media-preview-item">
                        {p.isVideo ? (
                          <video src={p.url} muted />
                        ) : (
                          <img src={p.url} alt={`Attachment ${i + 1}`} />
                        )}
                        <button
                          type="button"
                          className="media-remove-btn"
                          onClick={() => removeMediaAt(i)}
                          aria-label="Remove attachment"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {error && <p className="error-text">{error}</p>}
              {success && <p className="success-text">{success}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="submit-btn"
                style={{
                  opacity: isSubmitting ? 0.7 : 1,
                  cursor: isSubmitting ? "not-allowed" : "pointer"
                }}
              >
                {isSubmitting ? "SUBMITTING REVIEW..." : "POST REVIEW"}
              </button>
            </form>
          </section>

          <hr className="divider" />

          {/* 2. List of Reviews */}
          <h3 className="section-title">Past Submissions</h3>
          
          <div className="reviews-list">
            {reviews.length === 0 && !error ? (
              <p className="empty-state">No reviews submitted yet.</p>
            ) : (
              reviews.map((r) => (
                <article key={r.id} className="review-card">
                  <div className="card-header">
                    <b>{r.name || "Your Review"}</b>
                    <span className="stars">{renderStars(r.rating || 5)}</span>
                  </div>

                  <p className="comment">"{r.review || "No written review provided."}"</p>

                  {Array.isArray(r.mediaPaths) && r.mediaPaths.length > 0 && (
                    <div className="card-media-grid">
                      {r.mediaPaths.map((path, i) => (
                        isVideoPath(path) ? (
                          <video key={i} src={mediaUrl(path)} controls className="card-media-item" />
                        ) : (
                          <img key={i} src={mediaUrl(path)} alt={`Review attachment ${i + 1}`} className="card-media-item" />
                        )
                      ))}
                    </div>
                  )}

                  <div className="card-footer">
                    <span 
                      className="status-badge"
                      style={{ color: r.visible ? "#2ecc71" : "#dfb76c" }}
                    >
                      {r.visible ? "PUBLISHED" : "PENDING REVIEW"}
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </main>
      <style>{css}</style>
    </>
  );
}

const css = `
  .my-reviews-page {
    min-height: calc(100vh - 78px);
    width: 100%;
    margin: 0;
    padding: 80px 8%;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    color: #ffffff;
    box-sizing: border-box;
    font-family: system-ui, -apple-system, sans-serif;
  }

  .content-wrapper {
    max-width: 900px;
    margin: 0 auto;
  }

  .eyebrow {
    font-size: 11px;
    letter-spacing: 2px;
    color: #dfb76c;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    text-transform: uppercase;
  }

  .eyebrow .line {
    display: inline-block;
    width: 30px;
    height: 1px;
    background-color: #dfb76c;
  }

  .my-reviews-page h1 {
    font-family: Georgia, serif;
    font-size: clamp(32px, 4vw, 42px);
    line-height: 1.1;
    margin: 0 0 40px 0;
    font-weight: 400;
  }

  .form-container {
    padding: 40px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    background: rgba(15, 15, 15, 0.55);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.4);
    margin-bottom: 48px;
  }

  .form-title {
    font-family: Georgia, serif;
    font-size: 24px;
    color: #dfb76c;
    margin: 0 0 28px 0;
    font-weight: 400;
  }

  .review-form {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .label {
    font-size: 12px;
    font-weight: 600;
    color: #dfb76c;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  .input-field, .textarea-field {
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.15);
    padding: 14px 16px;
    border-radius: 6px;
    color: #fff;
    font-size: 15px;
    outline: none;
    font-family: inherit;
    transition: border-color 0.2s ease;
  }

  .textarea-field {
    resize: vertical;
    min-height: 100px;
  }

  .input-field:focus, .textarea-field:focus {
    border-color: #dfb76c;
  }

  .star-selector-container {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .star-btn {
    background: none;
    border: none;
    font-size: 32px;
    cursor: pointer;
    padding: 0;
    transition: transform 0.1s ease;
  }
  
  .star-btn:hover {
    transform: scale(1.1);
  }

  .rating-text {
    font-size: 14px;
    color: #a3a3a3;
    margin-left: 12px;
  }

  /* File input: visually hidden, styled via its <label> so it matches the
     rest of the form and stays a comfortable tap-target on mobile. */
  .file-input {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    opacity: 0;
  }

  .file-input-label {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    align-self: flex-start;
    background: rgba(223, 183, 108, 0.12);
    border: 1px dashed rgba(223, 183, 108, 0.5);
    color: #dfb76c;
    padding: 12px 18px;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
    transition: background 0.2s ease, border-color 0.2s ease;
    text-transform: none;
    letter-spacing: 0;
    font-weight: 500;
  }

  .file-input-label:hover {
    background: rgba(223, 183, 108, 0.2);
  }

  .media-preview-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
    gap: 10px;
    margin-top: 14px;
  }

  .media-preview-item {
    position: relative;
    aspect-ratio: 1 / 1;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }

  .media-preview-item img,
  .media-preview-item video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .media-remove-btn {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: none;
    background: rgba(0, 0, 0, 0.7);
    color: #fff;
    font-size: 12px;
    line-height: 1;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .card-media-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
    gap: 10px;
    margin: 0 0 20px 0;
  }

  .card-media-item {
    width: 100%;
    aspect-ratio: 1 / 1;
    object-fit: cover;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: #000;
  }

  .error-text {
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
    padding: 12px 16px;
    border-radius: 6px;
    border: 1px solid rgba(239, 68, 68, 0.2);
    font-size: 14px;
    margin: 0;
  }

  .success-text {
    color: #2ecc71;
    background: rgba(46, 204, 113, 0.1);
    padding: 12px 16px;
    border-radius: 6px;
    border: 1px solid rgba(46, 204, 113, 0.2);
    font-size: 14px;
    margin: 0;
  }

  .submit-btn {
    background: #dfb76c;
    color: #000;
    border: none;
    padding: 14px 28px;
    font-weight: 700;
    font-size: 12px;
    letter-spacing: 1px;
    border-radius: 6px;
    align-self: flex-start;
    transition: opacity 0.2s ease;
    text-transform: uppercase;
  }

  .submit-btn:hover {
    opacity: 0.9;
  }

  .divider {
    border: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    margin: 0 0 48px 0;
  }

  .section-title {
    font-family: Georgia, serif;
    font-size: 24px;
    color: #f5f1e8;
    margin: 0 0 24px 0;
    font-weight: 400;
  }

  .empty-state {
    color: #a3a3a3;
    font-style: italic;
    font-size: 15px;
  }

  .reviews-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .review-card {
    padding: 28px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    background: rgba(15, 15, 15, 0.55);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s ease, border-color 0.2s ease;
  }

  .review-card:hover {
    border-color: rgba(223, 183, 108, 0.2);
    transform: translateY(-2px);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    flex-wrap: wrap;
    gap: 12px;
  }

  .card-header b {
    font-size: 1.1rem;
    color: #f5f1e8;
    font-weight: 600;
  }

  .stars {
    color: #dfb76c;
    font-size: 20px;
    letter-spacing: 2px;
  }

  .comment {
    font-style: italic;
    margin: 0 0 20px 0;
    color: rgba(255, 255, 255, 0.85);
    line-height: 1.6;
    font-size: 15px;
  }

  .card-footer {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    padding-top: 16px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }

  .status-badge {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    background: rgba(0, 0, 0, 0.3);
    padding: 4px 10px;
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  @media(max-width: 600px) {
    .my-reviews-page { padding: 60px 5%; }
    .form-container { padding: 24px; }
    .review-card { padding: 20px; }
    .media-preview-grid, .card-media-grid { grid-template-columns: repeat(auto-fill, minmax(72px, 1fr)); }
  }
`;