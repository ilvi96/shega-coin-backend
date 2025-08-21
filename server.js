const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = 3000;
const uri = `mongodb+srv://shegacoin:${process.env.DB_PASSWORD}@cluster0.4kfi2bb.mongodb.net/shegaGame?retryWrites=true&w=majority`;
const dbName = 'shegaGame';
const collectionName = 'users';

app.use(cors());
app.use(express.json());

let db;

async function connectToMongoDB() {
    try {
        const client = new MongoClient(uri);
        await client.connect();
        console.log('Connected to MongoDB Atlas');
        db = client.db(dbName);
    } catch (error) {
        console.error('Failed to connect to MongoDB:', error);
        process.exit(1);
    }
}

connectToMongoDB();

app.post('/api/user/save', async (req, res) => {
    try {
        console.log('POST /api/user/save received:', req.body);
        const { userId, username, minedBalance, bonusBalance, totalBalance } = req.body;
        const collection = db.collection(collectionName);
        await collection.updateOne(
            { userId },
            { $set: { userId, username, minedBalance, bonusBalance, totalBalance, lastLogin: new Date() } },
            { upsert: true }
        );
        console.log(`User data saved for userId: ${userId}`);
        res.status(200).send({ success: true });
    } catch (error) {
        console.error('Error saving user data:', error);
        res.status(500).send({ success: false, error: error.message });
    }
});

app.get('/api/user/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        console.log(`GET /api/user/${userId} received`);
        const collection = db.collection(collectionName);
        const user = await collection.findOne({ userId });
        if (!user) {
            console.log(`User not found: ${userId}`);
            return res.status(404).send({ success: false, message: 'User not found' });
        }
        console.log('User found:', user);
        res.status(200).send(user);
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.status(500).send({ success: false, error: error.message });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        console.log('GET /api/users received');
        const collection = db.collection(collectionName);
        const users = await collection.find({}).toArray();
        console.log('Users fetched:', users);
        res.status(200).send(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).send({ success: false, error: error.message });
    }
});

app.get('/api/leaderboard', async (req, res) => {
    try {
        console.log('GET /api/leaderboard received');
        const collection = db.collection(collectionName);
        const leaderboard = await collection.find({})
            .sort({ totalBalance: -1 })
            .limit(10)
            .toArray();
        console.log('Leaderboard:', leaderboard);
        res.status(200).send(leaderboard);
    } catch (error) {
        console.error('Error fetching leaderboard:', error);
        res.status(500).send({ success: false, error: error.message });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});