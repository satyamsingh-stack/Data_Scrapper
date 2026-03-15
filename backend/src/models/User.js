const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_FILE = path.join(__dirname, '../../data/users.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize users file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Helper functions to manage users
const getUsers = () => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

const saveUsers = (users) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
};

const User = {
  // Find user by email
  async findOne(query) {
    const users = getUsers();
    if (query.email) {
      return users.find(u => u.email === query.email.toLowerCase()) || null;
    }
    if (query._id) {
      return users.find(u => u._id === query._id) || null;
    }
    return null;
  },

  // Find user by ID
  async findById(id) {
    const users = getUsers();
    return users.find(u => u._id === id) || null;
  },

  // Create new user
  async create(userData) {
    const users = getUsers();
    const newUser = {
      _id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      email: userData.email.toLowerCase(),
      name: userData.name,
      tokens: 10,
      createdAt: new Date().toISOString(),
      lastExtraction: null
    };

    // Hash password if provided
    if (userData.password) {
      newUser.password = await bcrypt.hash(userData.password, 12);
    }

    // Add Google OAuth fields if applicable
    if (userData.googleId) {
      newUser.googleId = userData.googleId;
      newUser.avatar = userData.avatar;
    }

    users.push(newUser);
    saveUsers(users);
    return newUser;
  },

  // Find and update user
  async findByIdAndUpdate(id, updateData) {
    const users = getUsers();
    const index = users.findIndex(u => u._id === id);
    if (index === -1) return null;

    users[index] = { ...users[index], ...updateData };
    saveUsers(users);
    return users[index];
  }
};

// Compare password method
User.comparePassword = async function(candidatePassword, hashedPassword) {
  if (!hashedPassword) return false;
  return bcrypt.compare(candidatePassword, hashedPassword);
};

module.exports = User;
