const express      = require('express');
const VerseOfDay   = require('../models/VerseOfDay');
const router       = express.Router();

// The master list of all verses (same as in the frontend)
const VERSES = [
  { ref:"Jeremiah 29:11",      text:"For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.", category:"Hope" },
  { ref:"Romans 15:13",        text:"May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.", category:"Hope" },
  { ref:"Isaiah 40:31",        text:"But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.", category:"Hope" },
  { ref:"Psalm 62:5",          text:"Yes, my soul, find rest in God; my hope comes from him.", category:"Hope" },
  { ref:"John 3:16",           text:"For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.", category:"Love" },
  { ref:"1 Corinthians 13:4–5",text:"Love is patient, love is kind. It does not envy, it does not boast, it is not proud. It does not dishonor others, it is not self-seeking.", category:"Love" },
  { ref:"1 John 4:19",         text:"We love because he first loved us.", category:"Love" },
  { ref:"Romans 8:38–39",      text:"For I am convinced that neither death nor life, neither angels nor demons, neither the present nor the future, nor any powers, neither height nor depth, nor anything else in all creation, will be able to separate us from the love of God.", category:"Love" },
  { ref:"Song of Solomon 8:7", text:"Many waters cannot quench love; rivers cannot sweep it away.", category:"Love" },
  { ref:"Philippians 4:13",    text:"I can do all this through him who gives me strength.", category:"Strength" },
  { ref:"Isaiah 41:10",        text:"So do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you; I will uphold you with my righteous right hand.", category:"Strength" },
  { ref:"Psalm 46:1",          text:"God is our refuge and strength, an ever-present help in trouble.", category:"Strength" },
  { ref:"Joshua 1:9",          text:"Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.", category:"Strength" },
  { ref:"2 Corinthians 12:9",  text:"But he said to me, My grace is sufficient for you, for my power is made perfect in weakness.", category:"Strength" },
  { ref:"John 14:27",          text:"Peace I leave with you; my peace I give you. I do not give to you as the world gives. Do not let your hearts be troubled and do not be afraid.", category:"Peace" },
  { ref:"Philippians 4:7",     text:"And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.", category:"Peace" },
  { ref:"Isaiah 26:3",         text:"You will keep in perfect peace those whose minds are steadfast, because they trust in you.", category:"Peace" },
  { ref:"Psalm 23:1–2",        text:"The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters.", category:"Peace" },
  { ref:"Hebrews 11:1",        text:"Now faith is confidence in what we hope for and assurance about what we do not see.", category:"Faith" },
  { ref:"Mark 11:24",          text:"Therefore I tell you, whatever you ask for in prayer, believe that you have received it, and it will be yours.", category:"Faith" },
  { ref:"Matthew 17:20",       text:"Truly I tell you, if you have faith as small as a mustard seed, you can say to this mountain, Move from here to there, and it will move.", category:"Faith" },
  { ref:"Proverbs 3:5–6",      text:"Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.", category:"Faith" },
  { ref:"James 1:5",           text:"If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault, and it will be given to you.", category:"Wisdom" },
  { ref:"Proverbs 4:7",        text:"The beginning of wisdom is this: Get wisdom, and whatever you get, get insight.", category:"Wisdom" },
  { ref:"Psalm 111:10",        text:"The fear of the Lord is the beginning of wisdom; all who follow his precepts have good understanding.", category:"Wisdom" },
  { ref:"Proverbs 1:7",        text:"The fear of the Lord is the beginning of knowledge, but fools despise wisdom and instruction.", category:"Wisdom" },
  { ref:"1 Thessalonians 5:16–18", text:"Rejoice always, pray continually, give thanks in all circumstances; for this is God's will for you in Christ Jesus.", category:"Gratitude" },
  { ref:"Psalm 100:4",         text:"Enter his gates with thanksgiving and his courts with praise; give thanks to him and praise his name.", category:"Gratitude" },
  { ref:"Colossians 3:17",     text:"And whatever you do, whether in word or deed, do it all in the name of the Lord Jesus, giving thanks to God the Father through him.", category:"Gratitude" },
  { ref:"Matthew 5:4",         text:"Blessed are those who mourn, for they will be comforted.", category:"Comfort" },
  { ref:"Psalm 34:18",         text:"The Lord is close to the brokenhearted and saves those who are crushed in spirit.", category:"Comfort" },
  { ref:"2 Corinthians 1:3–4", text:"Praise be to the God and Father of our Lord Jesus Christ, the Father of compassion and the God of all comfort, who comforts us in all our troubles.", category:"Comfort" },
  { ref:"Revelation 21:4",     text:"He will wipe every tear from their eyes. There will be no more death or mourning or crying or pain, for the old order of things has passed away.", category:"Comfort" },
];

// ─── GET /api/verses ───────────────────────────────────────────────────────
// Returns all verses (optionally filtered by ?category=Hope or ?search=text).
router.get('/', (req, res) => {
  let result = [...VERSES];

  if (req.query.category && req.query.category !== 'All') {
    result = result.filter(v => v.category.toLowerCase() === req.query.category.toLowerCase());
  }

  if (req.query.search) {
    const q = req.query.search.toLowerCase();
    result = result.filter(v =>
      v.text.toLowerCase().includes(q) ||
      v.ref.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q)
    );
  }

  res.json({ verses: result, count: result.length });
});

// ─── GET /api/verses/categories ────────────────────────────────────────────
// Returns all unique categories.
router.get('/categories', (req, res) => {
  const categories = ['All', ...new Set(VERSES.map(v => v.category))];
  res.json({ categories });
});

// ─── GET /api/verses/verse-of-the-day ─────────────────────────────────────
// Returns today's verse. The same verse is shown to ALL users for the entire day.
// A new verse is automatically picked each new day.
router.get('/verse-of-the-day', async (req, res) => {
  try {
    // Get today's date as YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];

    // Check if we already have a verse for today
    let todayEntry = await VerseOfDay.findOne({ date: today });

    if (!todayEntry) {
      // No verse set for today — pick one randomly and save it
      // Try to avoid repeating yesterday's verse
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      const yesterdayEntry = await VerseOfDay.findOne({ date: yesterdayStr });

      let newIndex;
      do {
        newIndex = Math.floor(Math.random() * VERSES.length);
      } while (yesterdayEntry && newIndex === yesterdayEntry.verseIndex);

      todayEntry = await VerseOfDay.create({ date: today, verseIndex: newIndex });
    }

    const verse = VERSES[todayEntry.verseIndex];
    res.json({ verse, date: today });

  } catch (err) {
    console.error('Verse of the day error:', err);
    // Fallback: return a random verse if DB fails
    const fallback = VERSES[Math.floor(Math.random() * VERSES.length)];
    res.json({ verse: fallback, date: new Date().toISOString().split('T')[0], fallback: true });
  }
});

module.exports = router;
