const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = "mongodb+srv://leslieallissonms_db_user:leslie.0808@cluster0.e9mprxf.mongodb.net/?appName=Cluster0";
const DB_NAME = "Registro de Sensores";
const COL_NAME = "Lecturas";

let client;
async function getDB() {
  if (!client) {
    client = new MongoClient(MONGO_URI);
    await client.connect();
  }
  return client.db(DB_NAME).collection(COL_NAME);
}

app.get('/', (req, res) => res.json({ status: 'SensorLog API activa' }));

app.post('/save', async (req, res) => {
  try {
    const col = await getDB();
    const doc = { ...req.body, savedAt: new Date() };
    const result = await col.insertOne(doc);
    res.json({ ok: true, id: result.insertedId });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.get('/readings', async (req, res) => {
  try {
    const col = await getDB();
    const docs = await col.find({}).sort({ savedAt: -1 }).limit(50).toArray();
    res.json({ ok: true, data: docs });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Servidor corriendo en puerto', PORT));
