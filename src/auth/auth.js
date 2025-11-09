const bcrypt = require("bcryptjs");
const { users } = require("../data/db");
const { isEmail, generateId, signToken } = require("../data/helpers");

// --------- AUTH SIGNUP ----------
async function signup(email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  if (!isEmail(normalizedEmail)) {
    throw new Error("Please enter a valid email");
  }

  if (password.trim().length < 6) {
    throw new Error("Password must be at least 6 characters");
  }

  const emailExists = users.some((u) => u.email === normalizedEmail);
  if (emailExists) {
    throw new Error("Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = {
    id: generateId(users),
    email: normalizedEmail,
    password: hashedPassword,
  };

  users.push(newUser);

  const token = signToken({ sub: newUser.id, email: newUser.email });

  return {
    token,
    user: {
      id: newUser.id,
      email: newUser.email,
    },
  };
}

// --------- AUTH LOGIN ----------
async function login(email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = users.find((u) => u.email === normalizedEmail);
  if (!user) {
    throw new Error("Wrong email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Wrong email or password");
  }

  const token = signToken({ sub: user.id, email: user.email });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
    },
  };
}

module.exports = { signup, login };