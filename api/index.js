const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const serverless = require('serverless-http');

const app = express();
app.use(express.json());
app.use(cors({ origin: '*', credentials: true }));

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';
const MONGODB_URI = process.env.MONGODB_URI || '';

let mongoReady = false;
let connectionPromise = null;

async function connectMongo() {
  if (mongoReady) return;
  if (!MONGODB_URI) {
    mongoReady = false;
    return; // in-memory fallback will be used
  }
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(MONGODB_URI, {
      maxPoolSize: 5
    }).then(() => { mongoReady = true; }).catch((err) => {
      console.error('Mongo connection error', err);
      mongoReady = false;
    });
  }
  await connectionPromise;
}

// In-memory fallback stores
const mem = {
  users: new Map(), // email -> user
  profiles: new Map(), // userId -> profile
  stats: new Map(), // userId -> [entries]
  foods: [],
  remedies: []
};

// Schemas (only used if Mongo is connected)
let User, Profile, Stat, Food, Remedy;
function initModels() {
  if (!mongoReady || User) return;
  const userSchema = new mongoose.Schema({
    email: { type: String, unique: true },
    passwordHash: String,
    name: String,
    age: Number,
    gender: String
  }, { timestamps: true });

  const profileSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    heightCm: Number,
    weightKg: Number,
    activityLevel: String,
    diseases: [String]
  }, { timestamps: true });

  const statSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    date: String,
    waterIntakeMl: Number,
    calories: Number,
    sleepHours: Number,
    weightKg: Number
  }, { timestamps: true, indexes: [{ userId: 1, date: 1, unique: true }] });

  const foodSchema = new mongoose.Schema({
    name: String,
    description: String,
    diseasesRecommendedFor: [String],
    dosha: String,
    image: String,
    nutrients: Object,
    calories: Number
  }, { timestamps: true });

  const remedySchema = new mongoose.Schema({
    disease: String,
    title: String,
    description: String,
    ingredients: [String],
    instructions: String
  }, { timestamps: true });

  User = mongoose.models.User || mongoose.model('User', userSchema);
  Profile = mongoose.models.Profile || mongoose.model('Profile', profileSchema);
  Stat = mongoose.models.Stat || mongoose.model('Stat', statSchema);
  Food = mongoose.models.Food || mongoose.model('Food', foodSchema);
  Remedy = mongoose.models.Remedy || mongoose.model('Remedy', remedySchema);
}

function signToken(user) {
  return jwt.sign({ sub: user._id || user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function normalizeEmail(email) { return String(email || '').trim().toLowerCase(); }

async function getFoods() {
  await connectMongo(); initModels();
  if (mongoReady) return await Food.find({}).lean();
  return mem.foods;
}
async function getRemedies() {
  await connectMongo(); initModels();
  if (mongoReady) return await Remedy.find({}).lean();
  return mem.remedies;
}

async function seedIfEmpty() {
  const foods = await getFoods();
  if (!foods || foods.length === 0) {
    const samples = [
      { name: 'Moong Dal Khichdi', description: 'Light, sattvic porridge; easy to digest', diseasesRecommendedFor: ['fever','gut issues','general'], dosha: 'Vata', image: '', nutrients: { protein: 12, fiber: 5 }, calories: 280 },
      { name: 'Buttermilk (Chaas)', description: 'Cooling probiotic drink with cumin', diseasesRecommendedFor: ['acidity','pitta imbalance','general'], dosha: 'Pitta', image: '', nutrients: { calcium: 120 }, calories: 80 },
      { name: 'Sesame Ladoo', description: 'Warm, iron-rich sweet with jaggery', diseasesRecommendedFor: ['anemia','weakness','vata imbalance'], dosha: 'Vata', image: '', nutrients: { iron: 4 }, calories: 150 },
      { name: 'Turmeric Milk', description: 'Golden milk; anti-inflammatory', diseasesRecommendedFor: ['cold','cough','inflammation'], dosha: 'Kapha', image: '', nutrients: { curcumin: 1 }, calories: 120 },
      { name: 'Amla Chutney', description: 'Vitamin C rich, boosts immunity', diseasesRecommendedFor: ['cold','immunity','general'], dosha: 'Pitta', image: '', nutrients: { vitaminC: 600 }, calories: 40 }
    ];
    await connectMongo(); initModels();
    if (mongoReady) {
      await Food.insertMany(samples);
    } else {
      mem.foods.push(...samples);
    }
  }
  const remedies = await getRemedies();
  if (!remedies || remedies.length === 0) {
    const rs = [
      { disease: 'acidity', title: 'Jeera Chaas', description: 'Cumin-spiced buttermilk cools Pitta', ingredients: ['Buttermilk','Cumin','Rock salt','Mint'], instructions: 'Whisk and drink post-lunch.' },
      { disease: 'cold', title: 'Tulsi-Ginger Decoction', description: 'Warms and clears Kapha congestion', ingredients: ['Tulsi','Ginger','Black pepper','Honey'], instructions: 'Boil herbs, strain, add honey.' },
      { disease: 'anemia', title: 'Sesame-Jaggery Ladoo', description: 'Iron-rich and grounding', ingredients: ['Sesame','Jaggery','Ghee'], instructions: 'Roast, grind, bind laddoos.' }
    ];
    await connectMongo(); initModels();
    if (mongoReady) {
      await Remedy.insertMany(rs);
    } else {
      mem.remedies.push(...rs);
    }
  }
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/auth/signup', async (req, res) => {
  const { email, password, name, age, gender } = req.body || {};
  const normEmail = normalizeEmail(email);
  if (!normEmail || !password || !name) return res.status(400).json({ error: 'Missing fields' });
  await connectMongo(); initModels();
  const passwordHash = await bcrypt.hash(password, 10);
  if (mongoReady) {
    try {
      const existing = await User.findOne({ email: normEmail });
      if (existing) return res.status(409).json({ error: 'Email already exists' });
      const user = await User.create({ email: normEmail, passwordHash, name, age, gender });
      const token = signToken(user);
      return res.json({ token, user: { id: String(user._id), email: user.email, name: user.name } });
    } catch (e) {
      return res.status(500).json({ error: 'Signup failed' });
    }
  } else {
    if (mem.users.has(normEmail)) return res.status(409).json({ error: 'Email already exists' });
    const id = String(Date.now());
    const user = { id, email: normEmail, passwordHash, name, age, gender };
    mem.users.set(normEmail, user);
    const token = signToken(user);
    return res.json({ token, user: { id, email: normEmail, name } });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const normEmail = normalizeEmail(email);
  await connectMongo(); initModels();
  if (mongoReady) {
    const user = await User.findOne({ email: normEmail });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signToken(user);
    return res.json({ token, user: { id: String(user._id), email: user.email, name: user.name } });
  } else {
    const user = mem.users.get(normEmail);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
    const token = signToken(user);
    return res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  }
});

app.get('/api/me', authMiddleware, async (req, res) => {
  await connectMongo(); initModels();
  if (mongoReady) {
    const user = await User.findById(req.userId).lean();
    if (!user) return res.status(404).json({ error: 'Not found' });
    return res.json({ id: String(user._id), email: user.email, name: user.name });
  } else {
    for (const u of mem.users.values()) {
      if (u.id === req.userId) return res.json({ id: u.id, email: u.email, name: u.name });
    }
    return res.status(404).json({ error: 'Not found' });
  }
});

app.get('/api/profile', authMiddleware, async (req, res) => {
  await connectMongo(); initModels();
  if (mongoReady) {
    const profile = await Profile.findOne({ userId: req.userId }).lean();
    return res.json(profile || {});
  } else {
    return res.json(mem.profiles.get(req.userId) || {});
  }
});

app.post('/api/profile', authMiddleware, async (req, res) => {
  const { heightCm, weightKg, activityLevel, diseases } = req.body || {};
  await connectMongo(); initModels();
  if (mongoReady) {
    const profile = await Profile.findOneAndUpdate(
      { userId: req.userId },
      { $set: { heightCm, weightKg, activityLevel, diseases } },
      { upsert: true, new: true }
    );
    return res.json(profile);
  } else {
    const p = { userId: req.userId, heightCm, weightKg, activityLevel, diseases };
    mem.profiles.set(req.userId, p);
    return res.json(p);
  }
});

app.get('/api/stats', authMiddleware, async (req, res) => {
  await connectMongo(); initModels();
  if (mongoReady) {
    const items = await Stat.find({ userId: req.userId }).sort({ date: 1 }).lean();
    return res.json(items);
  } else {
    return res.json(mem.stats.get(req.userId) || []);
  }
});

app.post('/api/stats', authMiddleware, async (req, res) => {
  const { date, waterIntakeMl, calories, sleepHours, weightKg } = req.body || {};
  const day = date || new Date().toISOString().slice(0,10);
  await connectMongo(); initModels();
  if (mongoReady) {
    const item = await Stat.findOneAndUpdate(
      { userId: req.userId, date: day },
      { $set: { waterIntakeMl, calories, sleepHours, weightKg, userId: req.userId, date: day } },
      { upsert: true, new: true }
    );
    return res.json(item);
  } else {
    const arr = mem.stats.get(req.userId) || [];
    const idx = arr.findIndex(x => x.date === day);
    const obj = { userId: req.userId, date: day, waterIntakeMl, calories, sleepHours, weightKg };
    if (idx >= 0) arr[idx] = obj; else arr.push(obj);
    mem.stats.set(req.userId, arr);
    return res.json(obj);
  }
});

app.get('/api/foods/featured', async (req, res) => {
  await seedIfEmpty();
  const foods = await getFoods();
  return res.json(foods.slice(0, 4));
});

app.get('/api/remedies', async (req, res) => {
  await seedIfEmpty();
  const remedies = await getRemedies();
  return res.json(remedies);
});

app.get('/api/remedy-of-the-day', async (req, res) => {
  await seedIfEmpty();
  const remedies = await getRemedies();
  if (!remedies.length) return res.json(null);
  const idx = new Date().getDate() % remedies.length;
  return res.json(remedies[idx]);
});

app.get('/api/recommendations', async (req, res) => {
  await seedIfEmpty();
  const { disease = '', dosha = '' } = req.query;
  const foods = await getFoods();
  const d = String(disease).toLowerCase();
  const filtered = foods.filter(f => (!d || (f.diseasesRecommendedFor||[]).some(x => String(x).toLowerCase().includes(d))) && (!dosha || f.dosha === dosha));
  return res.json(filtered);
});

app.post('/api/chatbot', async (req, res) => {
  await seedIfEmpty();
  const { message = '' } = req.body || {};
  const text = String(message).toLowerCase();
  const remedies = await getRemedies();
  const foods = await getFoods();
  let disease = '';
  const known = Array.from(new Set([].concat(...remedies.map(r => r.disease))));
  for (const k of known) { if (text.includes(String(k).toLowerCase())) { disease = k; break; } }
  const suggestions = disease ? foods.filter(f => (f.diseasesRecommendedFor||[]).map(String).map(s=>s.toLowerCase()).includes(disease.toLowerCase())).slice(0,3) : foods.slice(0,3);
  const remedy = disease ? remedies.find(r => String(r.disease).toLowerCase() === disease.toLowerCase()) : remedies[0];
  const reply = disease
    ? `For ${disease}, consider: ${suggestions.map(s=>s.name).join(', ')}. Remedy: ${remedy.title} - ${remedy.description}`
    : `Tell me about a concern (e.g., acidity, cold). Try: ${suggestions.map(s=>s.name).join(', ')}`;
  return res.json({ reply, disease: disease || null });
});

module.exports = serverless(app);
