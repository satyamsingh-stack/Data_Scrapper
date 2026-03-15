const fetchOverpassBusinesses = require("../services/overpassService");
const User = require("../models/User");

// Middleware to check authentication (used in routes)
exports.requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

exports.extractLeads = async (req, res) => {
  try {
    const { city, category } = req.body;

    if (!city || !category) {
      return res.status(400).json({ error: "City and category are required" });
    }

    // Get user from request (set by auth middleware)
    const userId = req.userId;
    
    // Fetch user to check tokens
    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    // Check if user has tokens
    if (user.tokens <= 0) {
      return res.status(403).json({ 
        error: "You are not able to continue extracting since all the tokens are finished.",
        tokens: 0,
        canExtract: false
      });
    }

    const { error, results } = await fetchOverpassBusinesses(city, category);
    if (error) {
      return res.status(404).json({ error });
    }

    // Deduct tokens (all 10 tokens for each extraction)
    const tokensToDeduct = 10;
    const newTokens = Math.max(0, user.tokens - tokensToDeduct);
    
    // Update user tokens
    await User.findByIdAndUpdate(userId, {
      tokens: newTokens,
      lastExtraction: new Date().toISOString()
    });

    res.json({
      results,
      tokens: newTokens,
      canExtract: newTokens > 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Overpass request failed" });
  }
};
