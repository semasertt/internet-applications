// we write html code in the ejs files and put <%= %> into the changing parts just. And stay one line in server side. res.render('index', {products });


// =====================================================================
//  PACKAGES
// =====================================================================
// we add packets into the code
const express = require('express');
const session = require('express-session');
const db = require('./db');                        // table create and data insert into the tbale when this line is run

const app = express();                             // create the application


// =====================================================================
//  SETTINGS & MIDDLEWARE
// =====================================================================
// Express'e diyoruz ki: "sayfa şablonların EJS dosyası, views/ klasöründe duruyor".
// Bu sayede res.render('index') yazınca views/index.ejs açılır ve HTML'e çevrilir.
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: false }));

// serve files in public/ folder as they are (css, images). <link href="/style.css"> -> public/style.css
app.use(express.static('public'));

app.use(session({
    secret: 'secret',                              // secret key for cookie
    resave: false,                                 // if session doesn't change dont save it.
    saveUninitialized: true                        // open session for new user
}));

// out middleware : ıf there is no user cart create empty list,
// next() -> go to the next middleware or route handler
app.use((req, res, next) => {
    if (!req.session.cart) req.session.cart = [];
    next();
});


// =====================================================================
//  ROUTES
// =====================================================================
// route'lar
// get -> just read and hshow the page res.render
// post -> change somethings and forwarded res.redirect


// =====================================================================
//  GET /  ->  MAIN PAGE (list of products)
// =====================================================================
// main page
app.get('/', (req, res) => {
    const products = db.prepare('SELECT * FROM products').all();

    // if another user bought a product that is in my cart, remove it from my cart
    // (so the "Checkout (n)" number is always correct)
    req.session.cart = req.session.cart.filter(id => products.some(p => p.id === id));

    const message = req.session.message;           // get the message from the session(information messages)
    delete req.session.message;                    // ıf we don't delete the message, it will be shown again when the page is refreshed.

    // view/index.ejs dosyaısnı bu verlerle doldur ve HTML olarak gönder.
    res.render('index', { products, message, cartCount: req.session.cart.length });
});


// =====================================================================
//  POST /cart/add  ->  ADD PRODUCT TO CART
// =====================================================================
app.post('/cart/add', (req, res) => {
    const id = Number(req.body.id);                // get the product id from the form, transform text to number
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);

    if (!product) {
        req.session.message = 'Product not found';
    } else if (req.session.cart.includes(id)) {
        req.session.message = 'Product already in cart';
    } else {
        req.session.cart.push(id);
        req.session.message = `${product.name} added to cart`;
    }
    res.redirect('/');
});


// =====================================================================
//  GET /cart  ->  CHECKOUT PAGE (products in the cart)
// =====================================================================
app.get('/cart', (req, res) => {
    // Sepetteki her id için ürünü DB'den çek.
    // Başka bir kullanıcı ürünü satın aldıysa .get() undefined döner, filter onları atar.
    const items = req.session.cart
        .map(id => db.prepare('SELECT * FROM products WHERE id = ?').get(id))
        // output of map: [ { id: 1, name: 'Laptop' }, undefined, { id: 5, name: 'Headphones' } ]
        .filter(p => p !== undefined);             // delete undefined items from the array.

    const message = req.session.message;
    delete req.session.message;

    res.render('cart', { items, message });
});


// =====================================================================
//  POST /cart/remove  ->  REMOVE PRODUCT FROM CART
// =====================================================================
app.post('/cart/remove', (req, res) => {
    const id = Number(req.body.id);
    // keep every id except this one -> removes this product from the cart
    req.session.cart = req.session.cart.filter(x => x !== id);
    req.session.message = 'Product removed from cart.';
    res.redirect('/cart');
});


// =====================================================================
//  POST /cart/cancel  ->  CANCEL PURCHASE (clear the cart)
// =====================================================================
app.post('/cart/cancel', (req, res) => {
    req.session.cart = [];                         // sepeti boşalt
    req.session.message = 'Purchase cancelled. Your cart has been cleared';
    res.redirect('/');
});


// =====================================================================
//  buyAll  ->  DELETE BOUGHT PRODUCTS FROM DATABASE (CRITICAL SECTION)
// =====================================================================
// ---------- SATIN ALMAYI TAMAMLA (KRİTİK BÖLÜM) ----------
// db.transaction(...): içindeki tüm işlemler ya HEPSİ birden olur ya HİÇBİRİ olmaz.
// İçeride bir hata fırlatılırsa (throw) yapılan bütün silmeler geri alınır (rollback).
const buyAll = db.transaction((ids) => {
    const del = db.prepare('DELETE FROM products WHERE id = ?');
    for (const id of ids) {
        const result = del.run(id);
        // changes = silinen satır sayısı. 0 ise ürünü başka bir kullanıcı önce almış demektir.
        if (result.changes === 0) {
            throw new Error('Product already sold');
        }
    }
});
// Neden güvenli? better-sqlite3 senkron çalışır. Node da tek iş parçacığıyla
// (single thread) çalıştığı için bu fonksiyon çalışırken başka bir kullanıcının
// isteği araya giremez. İki kullanıcı aynı anda "Finalize" dese bile işlemler
// sırayla yapılır: ilki ürünü siler, ikincisinde changes 0 gelir ve hata verilir.


// =====================================================================
//  POST /cart/finalize  ->  FINALIZE PURCHASE (buy the cart)
// =====================================================================
app.post('/cart/finalize', (req, res) => {
    const cart = req.session.cart;

    if (cart.length === 0) {
        req.session.message = 'Your cart is empty.';
        return res.redirect('/cart');
    }

    try {
        buyAll(cart);                              // hepsini satın almayı dene
        req.session.cart = [];                     // başarılı, sepeti boşalt
        req.session.message = 'Purchase completed successfully!';
        res.redirect('/');                         // başarılıysa ana sayfaya dön
    } catch (err) {
        // Başarısız oldu, transaction her şeyi geri aldı.
        // Artık veritabanında olmayan (başkasının aldığı) ürünleri sepetten çıkar.
        req.session.cart = cart.filter(id =>
            db.prepare('SELECT id FROM products WHERE id = ?').get(id)
        );
        req.session.message =
            'Purchase failed: some products were bought by another user and were removed from your cart. Please review your cart.';
        res.redirect('/cart');                     // başarısızsa sepet sayfasına geri dön
    }
});


// ============================================================
// 5) SUNUCUYU BAŞLAT
// ============================================================
app.listen(3000, () => console.log('Server running: http://localhost:3000'));
