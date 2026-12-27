import React from "react";
import { useRef, useState } from "react";
import { ImagePlus, X, Send, LoaderCircle } from "lucide-react";
import Avatar from "./Avatar";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function Composer({ onCreated }) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const chooseFile = (event) => {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!selected.type.startsWith("image/"))
      return window.alert("Please choose an image file.");
    if (selected.size > 5 * 1024 * 1024)
      return window.alert("Image must be smaller than 5 MB.");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setImageUrl("");
  };
  const submit = async (event) => {
    event.preventDefault();
    if (!text.trim() && !file && !imageUrl.trim()) return;
    setBusy(true);
    try {
      let finalImage = imageUrl.trim();
      if (file) {
        const body = new FormData();
        body.append("image", file);
        const { data } = await api.post("/posts/upload", body, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        finalImage = data.imageUrl;
      }
      const { data } = await api.post("/posts", {
        text: text.trim(),
        imageUrl: finalImage,
      });
      onCreated(data);
      setText("");
      setImageUrl("");
      setFile(null);
      setPreview("");
      if (fileRef.current) fileRef.current.value = "";
    } catch (error) {
      window.alert(
        error.response?.data?.message || "Could not publish your post.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="composer-card" onSubmit={submit}>
      <div className="composer-top">
        <Avatar name={user.username} />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`What's on your mind, ${user.username}?`}
          rows="2"
          maxLength="2000"
        />
      </div>
      {(preview || imageUrl) && (
        <div className="preview-wrap">
          <img
            src={preview || imageUrl}
            alt="Post preview"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <button
            type="button"
            onClick={() => {
              setPreview("");
              setFile(null);
              setImageUrl("");
              if (fileRef.current) fileRef.current.value = "";
            }}
            aria-label="Remove image"
          >
            <X size={16} />
          </button>
        </div>
      )}
      <div className="composer-bottom">
        <div className="composer-tools">
          <button
            type="button"
            className="tool-button"
            onClick={() => fileRef.current?.click()}
          >
            <ImagePlus size={18} /> Photo
          </button>
          <button
            type="button"
            className="tool-button url-tool"
            onClick={() => {
              const value = window.prompt("Paste an image URL");
              if (value) {
                setImageUrl(value);
                setFile(null);
                setPreview("");
              }
            }}
          >
            <span className="link-symbol">↗</span> Image URL
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={chooseFile}
          />
        </div>
        <button
          className="primary-button publish-button"
          disabled={busy || (!text.trim() && !file && !imageUrl.trim())}
        >
          {busy ? (
            <>
              <LoaderCircle className="spin" size={17} /> Posting
            </>
          ) : (
            <>
              <Send size={16} /> Share post
            </>
          )}
        </button>
      </div>
    </form>
  );
}
