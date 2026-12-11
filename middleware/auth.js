import User from "../models/user.models.js";

const unauthorized = (res) =>
  res.status(401).json({ message: "Invalid or missing credentials" });

const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Basic ")) return unauthorized(res);

    const decoded = Buffer.from(header.split(" ")[1], "base64").toString("utf8");
    const i = decoded.indexOf(":"); // split on the FIRST colon only
    if (i === -1) return unauthorized(res);

    const email = decoded.slice(0, i).trim().toLowerCase();
    const password = decoded.slice(i + 1);

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.matchPassword(password))) return unauthorized(res);

    req.user = { _id: user._id, name: user.name, email: user.email };
    next();
  } catch (err) {
    next(err);
  }
};

export default auth;