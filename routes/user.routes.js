import express from "express";
import User from "../models/user.models.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// forwards rejected promises to the error handler (works on Express 4 and 5)
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// never send the password hash back
const toPublic = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  createdAt: u.createdAt,
  updatedAt: u.updatedAt,
});

// CREATE (public)
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const user = await User.create({ name, email, password });
    res.status(201).json(toPublic(user));
  })
);

// everything below requires Basic Auth
router.use(auth);

// READ all
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  })
);

// READ one
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  })
);

// UPDATE (findById + save so the password hook runs)
router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { name, email, password } = req.body;
    if (name !== undefined) user.name = name;
    if (email !== undefined) user.email = email;
    if (password) user.password = password; // re-hashed by pre("save")

    await user.save();
    res.json(toPublic(user));
  })
);

// DELETE
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  })
);

export default router;