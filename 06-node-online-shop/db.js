const Database  = require('better-sqlite3');
const db = new Database('shop.db'); // create database file if not exists

db.exec(`
    CREATE TABLE IF NOT EXISTS products(
    id INTEGER PRIMARY KEY AUTOINCREMENT,  
    name TEXT NOT NULL,
    image TEXT
   )
`);  // id -> give unique number for each product and name can not be null
     // image -> file name of the product photo in public/images (e.g. 'laptop.jpg')

const count = db.prepare(`SELECT COUNT(*) AS n FROM products`).get().n;
// prepare -> prepare the query and get() -> execute the query and return.

if(count === 0){
    const insert = db.prepare(`INSERT INTO products(name, image) VALUES(?, ?)`);
    // VALUES(?, ?) -> data binding, each ? is a placeholder. Values are given in the same order.
    const seed = [
      { name: 'Laptop',     image: 'laptop.jpg' },
      { name: 'Mouse',      image: 'mouse.jpg' },
      { name: 'Keyboard',   image: 'keyboard.jpg' },
      { name: 'Monitor',    image: 'monitor.jpg' },
      { name: 'Headphones', image: 'headphones.jpg' },
      { name: 'Webcam',     image: 'webcam.jpg' }
    ];
    seed.forEach(p => insert.run(p.name, p.image));   // first ? -> name, second ? -> image
}

module.exports = db;

