const db = require('./database');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
require('dotenv').config();

const CONNECTION_STRING = process.env.CONNECTION_STRING || 'mongodb://127.0.0.1:27017/cyber_carnival';

const mongoUserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true },
    status: { type: String, required: true },
    two_factor_secret: { type: String },
    is_mfa_active: { type: Boolean, default: false }
});
const MongoUser = mongoose.model('User', mongoUserSchema);

async function seedData() {
    try {
        await mongoose.connect(CONNECTION_STRING);
        console.log('Connected to MongoDB');

        try {
            await MongoUser.collection.drop();
            console.log('Dropped legacy collection and authentication data from MongoDB');
        } catch (e) {
            console.log('Collection did not exist yet, skipping drop.');
        }


        const defaultPassword = await bcrypt.hash('password123', 10);
        const managerPassword = await bcrypt.hash('admin123', 10);

        const usersToCreate = [
            { username: 'manager', password: managerPassword, role: 'manager' }
        ];

        for (let i = 1; i <= 15; i++) usersToCreate.push({ username: `employee${i}`, password: defaultPassword, role: 'employee' });
        for (let i = 1; i <= 10; i++) usersToCreate.push({ username: `tech${i}`, password: defaultPassword, role: 'technician' });
        for (let i = 1; i <= 3; i++) usersToCreate.push({ username: `super${i}`, password: defaultPassword, role: 'supervisor' });

        for (const user of usersToCreate) {
            await MongoUser.create({
                username: user.username,
                password: user.password,
                role: user.role,
                status: 'approved',
                is_mfa_active: false
            });
        }

        db.serialize(() => {
            db.run(`DELETE FROM activity_logs`);
            db.run(`DELETE FROM issues`);
            console.log('Cleared SQLite event logs');

            console.log(`Successfully seeded ${usersToCreate.length} standard users exclusively into MongoDB!`);
            db.close();
            mongoose.disconnect();
        });

    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
}

seedData();
