import { Router } from "express";
import multer from "multer";
import auth from "../middleware/auth.js";
import Post from "../models/Post.js";
import User from "../models/User.js";
import { cloudinary, configured } from "../config/cloudinary.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) cb(null, true);
    else cb(new Error("Only image files are allowed."));
  }
});

router.get("/", async (_req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Could not load posts.", error: error.message });
  }
});

router.post("/upload", auth, upload.single("image"), async (req, res) => {
  try {
    if (!configured) return res.status(503).json({ message: "Image upload is not configured. Add Cloudinary credentials or use an image URL." });
    if (!req.file) return res.status(400).json({ message: "Choose an image first." });
    const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    const result = await cloudinary.uploader.upload(dataUri, { folder: "3w-social" });
    res.json({ imageUrl: result.secure_url });
  } catch (error) {
    res.status(400).json({ message: error.message || "Image upload failed." });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const text = String(req.body.text || "").trim();
    const imageUrl = String(req.body.imageUrl || "").trim();
    if (!text && !imageUrl) return res.status(400).json({ message: "Add some text or choose an image before posting." });
    if (text.length > 2000) return res.status(400).json({ message: "Post text must be 2,000 characters or fewer." });
    if (imageUrl && !/^https?:\/\//i.test(imageUrl)) return res.status(400).json({ message: "Image URL must start with http:// or https://." });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: "Account not found." });
    const post = await Post.create({ user: user._id, username: user.username, text, imageUrl });
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: "Could not create post.", error: error.message });
  }
});

router.post("/:id/like", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    const alreadyLiked = post.likes.some(id => id.toString() === req.user.id);
    if (alreadyLiked) post.likes = post.likes.filter(id => id.toString() !== req.user.id);
    else post.likes.push(req.user.id);
    await post.save();
    res.json({ likes: post.likes, liked: !alreadyLiked });
  } catch (error) {
    res.status(500).json({ message: "Could not update like.", error: error.message });
  }
});

router.post("/:id/comments", auth, async (req, res) => {
  try {
    const text = String(req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Comment cannot be empty." });
    if (text.length > 500) return res.status(400).json({ message: "Comment must be 500 characters or fewer." });
    const user = await User.findById(req.user.id);
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    post.comments.push({ user: user._id, username: user.username, text });
    await post.save();
    res.status(201).json(post.comments[post.comments.length - 1]);
  } catch (error) {
    res.status(500).json({ message: "Could not add comment.", error: error.message });
  }
});

export default router;
