const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.run(`DELETE FROM users WHERE role = 'manager' AND username != 'manager'`, function (err) {
        if (err) {
            console.error('Error deleting pending manager:', err);
        } else {
            console.log(`Deleted ${this.changes} pending manager request(s).`);
        }
        db.close();
    });
});
