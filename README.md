const express     = require('express');
const User        = require('../models/User');
const requireAuth = require('../middleware/auth');
const router      = express.Router();

// All favorites routes require the user to be logged in
router.use(requireAuth);

// ─── GET /api/favorites ────────────────────────────────────────────────────
// Returns all saved favorite verses for the logged-in user.
router.get('/', async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('favorites');
    if (!user) return res.status(404).json({ error: 'User not found.' });

    // Return favorites sorted newest first
    const sorted = [...user.favorites].sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
    res.json({ favorites: sorted, count: sorted.length });

  } catch (err) {
    console.error('Get favorites error:', err);
    res.status(500).json({ error: 'Could not load favorites.' });
  }
});

// ─── POST /api/favorites ───────────────────────────────────────────────────
// Saves a verse to the user's favorites.
// Body: { ref, text, category }
router.post('/', async (req, res) => {
  try {
    const { ref, text, category } = req.body;

    if (!ref || !text || !category) {
      return res.status(400).json({ error: 'ref, text, and category are required.' });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    // Don't save duplicates — check if already in favorites
    const alreadySaved = user.favorites.some(f => f.ref === ref);
    if (alreadySaved) {
      return res.status(409).json({ error: 'This verse is already in your favorites.' });
    }

    user.favorites.push({ ref, text, category });
    await user.save();

    res.status(201).json({
      message: `"${ref}" added to favorites!`,
      favorites: user.favorites
    });

  } catch (err) {
    console.error('Add favorite error:', err);
    res.status(500).json({ error: 'Could not save favorite.' });
  }
});

// ─── DELETE /api/favorites/:ref ────────────────────────────────────────────
// Removes a verse from favorites by its reference (e.g. "John 3:16").
// The ref is URL-encoded, e.g. /api/favorites/John%203%3A16
router.delete('/:ref', async (req, res) => {
  try {
    const ref = decodeURIComponent(req.params.ref);
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const originalCount = user.favorites.length;
    user.favorites = user.favorites.filter(f => f.ref !== ref);

    if (user.favorites.length === originalCount) {
      return res.status(404).json({ error: 'Verse not found in favorites.' });
    }

    await user.save();
    res.json({ message: `"${ref}" removed from favorites.`, favorites: user.favorites });

  } catch (err) {
    console.error('Remove favorite error:', err);
    res.status(500).json({ error: 'Could not remove favorite.' });
  }
});

// ─── GET /api/favorites/check/:ref ────────────────────────────────────────
// Quickly checks if a specific verse is in the user's favorites.
router.get('/check/:ref', async (req, res) => {
  try {
    const ref = decodeURIComponent(req.params.ref);
    const user = await User.findById(req.userId).select('favorites');
    const isFavorite = user?.favorites?.some(f => f.ref === ref) ?? false;
    res.json({ isFavorite });
  } catch (err) {
    res.status(500).json({ error: 'Could not check favorite status.' });
  }
});

module.exports = router;
