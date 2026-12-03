// we write html code in the ejs files and put <%= %> into the changing parts just. And stay one line in server side. res.render('index', {products });


// =====================================================================
//  PACKAGES
// =====================================================================
// we add packets into the code
const express = require('express');
const session = require('express-session');
const initDb = require('./db');                    // async function: opens DB, creates table, inserts data
let db;                                            // filled in at startup (see bottom of the file)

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
app.get('/', async (req, res) => {
    const products = await db.all('SELECT * FROM products');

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
app.post('/cart/add', async (req, res) => {
    const id = Number(req.body.id);                // get the product id from the form, transform text to number
    const product = await db.get('SELECT * FROM products WHERE id = ?', id);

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
app.get('/cart', async (req, res) => {
    // Sepetteki her id için ürünü DB'den çek.
    // map async fonksiyon döndürdüğü için Promise dizisi oluşur; Promise.all hepsini bekler.
    // Başka bir kullanıcı ürünü satın aldıysa db.get() undefined döner, filter onları atar.
    const found = await Promise.all(
        req.session.cart.map(id => db.get('SELECT * FROM products WHERE id = ?', id))
    );
    // output: [ { id: 1, name: 'Laptop' }, undefined, { id: 5, name: 'Headphones' } ]
    const items = found.filter(p => p !== undefined);  // delete undefined items from the array.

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
//  LOCK  ->  ONLY ONE FINALIZE AT A TIME (CRITICAL SECTION)
// =====================================================================
// Kod artık asenkron: her "await" noktasında Node başka bir isteğe geçebilir.
// Yani iki kullanıcı aynı anda "Finalize" derse işlemleri iç içe geçebilir.
// Ayrıca tek bir DB bağlantısı var; iki BEGIN aynı bağlantıda üst üste açılamaz.
// Çözüm: Promise zinciriyle basit bir kilit. Her finalize bir öncekinin
// bitmesini bekler, böylece kritik bölüm sırayla çalışır.
let lock = Promise.resolve();
function withLock(fn) {
    const result = lock.then(fn);                  // önceki iş bitince fn'i çalıştır
    lock = result.catch(() => {});                 // hata olsa bile kilit zinciri devam etsin
    return result;
}


// =====================================================================
//  buyAll  ->  DELETE BOUGHT PRODUCTS FROM DATABASE (CRITICAL SECTION)
// =====================================================================
// Transaction: içindeki tüm işlemler ya HEPSİ birden olur ya HİÇBİRİ olmaz.
// Bir ürün zaten satılmışsa ROLLBACK ile yapılan bütün silmeler geri alınır.
async function buyAll(ids) {
    await db.exec('BEGIN IMMEDIATE');              // yazma kilidini hemen al
    try {
        for (const id of ids) {
            const result = await db.run('DELETE FROM products WHERE id = ?', id);
            // changes = silinen satır sayısı. 0 ise ürünü başka bir kullanıcı önce almış demektir.
            if (result.changes === 0) {
                throw new Error('Product already sold');
            }
        }
        await db.exec('COMMIT');                   // hepsi başarılı -> kalıcı yap
    } catch (err) {
        await db.exec('ROLLBACK');                 // biri başarısız -> hepsini geri al
        throw err;
    }
}


// =====================================================================
//  POST /cart/finalize  ->  FINALIZE PURCHASE (buy the cart)
// =====================================================================
app.post('/cart/finalize', async (req, res) => {
    const cart = req.session.cart;

    if (cart.length === 0) {
        req.session.message = 'Your cart is empty.';
        return res.redirect('/cart');
    }

    try {
        await withLock(() => buyAll(cart));        // hepsini satın almayı dene (sırayla)
        req.session.cart = [];                     // başarılı, sepeti boşalt
        req.session.message = 'Purchase completed successfully!';
        res.redirect('/');                         // başarılıysa ana sayfaya dön
    } catch (err) {
        // Başarısız oldu, transaction her şeyi geri aldı.
        // Artık veritabanında olmayan (başkasının aldığı) ürünleri sepetten çıkar.
        const stillThere = await Promise.all(
            cart.map(id => db.get('SELECT id FROM products WHERE id = ?', id))
        );
        req.session.cart = cart.filter((id, i) => stillThere[i] !== undefined);
        req.session.message =
            'Purchase failed: some products were bought by another user and were removed from your cart. Please review your cart.';
        res.redirect('/cart');                     // başarısızsa sepet sayfasına geri dön
    }
});


// ============================================================
// 5) SUNUCUYU BAŞLAT
// ============================================================
// Önce veritabanı hazır olsun (async), sonra sunucu istek kabul etmeye başlasın.
initDb().then(database => {
    db = database;
    app.listen(3000, () => console.log('Server running: http://localhost:3000'));
});
