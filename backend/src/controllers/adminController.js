const User = require('../models/User');

// Admin token update endpoint (protected by admin JWT)
exports.updateTokens = async (req, res) => {
  try {
    const { email, userId, tokens, add } = req.body;

    if (!email && !userId) {
      return res.status(400).json({ error: 'Provide email or userId' });
    }

    if (tokens === undefined && add === undefined) {
      return res.status(400).json({ error: 'Provide tokens or add' });
    }

    const lookup = userId
      ? await User.findById(userId)
      : await User.findOne({ email: String(email).toLowerCase() });

    if (!lookup) {
      return res.status(404).json({ error: 'User not found' });
    }

    let nextTokens = lookup.tokens || 0;

    if (add !== undefined) {
      const increment = Number(add);
      if (Number.isNaN(increment)) {
        return res.status(400).json({ error: 'Invalid add value' });
      }
      nextTokens = Math.max(0, nextTokens + increment);
    } else {
      const absolute = Number(tokens);
      if (Number.isNaN(absolute)) {
        return res.status(400).json({ error: 'Invalid tokens value' });
      }
      nextTokens = Math.max(0, absolute);
    }

    const updated = await User.findByIdAndUpdate(lookup._id, { tokens: nextTokens });

    return res.json({
      message: 'Tokens updated',
      user: {
        id: updated._id,
        email: updated.email,
        name: updated.name,
        tokens: updated.tokens
      }
    });
  } catch (error) {
    console.error('Admin token update error:', error);
    return res.status(500).json({ error: 'Failed to update tokens' });
  }
};
