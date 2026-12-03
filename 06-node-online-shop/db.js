// sqlite3 -> asenkron SQLite sürücüsü (callback'li)
// sqlite  -> sqlite3'ü Promise'e çevirir, böylece async/await kullanabiliriz
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

// Veritabanını açar, tabloyu oluşturur, boşsa örnek ürünleri ekler.
// async -> fonksiyon bir Promise döner; app.js sunucuyu başlatmadan önce bunu await eder.
async function initDb() {
    const db = await open({
        filename: 'shop.db',               // create database file if not exists
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS products(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        image TEXT
       )
    `);  // id -> give unique number for each product and name can not be null
         // image -> file name of the product photo in public/images (e.g. 'laptop.jpg')

    const { n: count } = await db.get(`SELECT COUNT(*) AS n FROM products`);
    // get() -> execute the query and return the first row (as a Promise)

    if (count === 0) {
        const seed = [
            { name: 'Laptop',     image: 'laptop.jpg' },
            { name: 'Mouse',      image: 'mouse.jpg' },
            { name: 'Keyboard',   image: 'keyboard.jpg' },
            { name: 'Monitor',    image: 'monitor.jpg' },
            { name: 'Headphones', image: 'headphones.jpg' },
            { name: 'Webcam',     image: 'webcam.jpg' }
        ];
        for (const p of seed) {
            // VALUES(?, ?) -> data binding, each ? is a placeholder. Values are given in the same order.
            await db.run(`INSERT INTO products(name, image) VALUES(?, ?)`, p.name, p.image);
        }
    }

    return db;
}

module.exports = initDb;
