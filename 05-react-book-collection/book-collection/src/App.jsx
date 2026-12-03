import { useState } from "react";
import initialBooks from "./data/book.json";
import "./App.css";

function App() {
  let [books, setBooks] = useState(initialBooks); // kitap listesi
  let [search, setSearch] = useState(""); // arama kutusuna yazılan yazı
  let [sort, setSort] = useState("name"); // seçilen sıralama
  // ekleme işlemleri her kutu için hafıza
  let [name, setName] = useState("");
  let [description, setDescription] = useState("");
  let [image, setImage] = useState("");
  let [rating, setRating] = useState(5);

  // aramaya uyan kitaplar
  let shownBooks = books.filter(book =>
    book.name.toLowerCase().includes(search.toLowerCase())
  );

  // kitapları ikişer ikişer karşılaştırıp sıralar
  shownBooks.sort((a, b) => {
    if (sort === "rating") {
      return b.rating - a.rating; // yüksek puan üstte
    }
    return a.name.localeCompare(b.name); // alfabetik sıra
  });

  function removeBook(id) {
    setBooks(books.filter(book => book.id !== id)); // bu id dışındaki kitapları tut
  }

  function changeRating(id, rating) {
    setBooks(books.map(book =>
      book.id === id ? { ...book, rating: rating } : book // sadece seçilen kitabın puanı değişir
    ));
  }

  function addBook(e) {
    e.preventDefault();
    let newBook = {
      id: Date.now(),
      name: name,
      description: description,
      image: image,
      rating: rating
    };
    setBooks([...books, newBook]);
    setName("");
    setDescription("");
    setImage("");
    setRating(5);
  }

  return (
    <div>
      <h1>Welcome to my book collection</h1>

      <form onSubmit={addBook}>
        <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
        <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} required />
        <input placeholder="Image URL" value={image} onChange={e => setImage(e.target.value)} required />
        <select value={rating} onChange={e => setRating(Number(e.target.value))}>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
        </select>
        <button>Add book</button>
      </form>

      <div className="toolbar">
        <input
          placeholder="Search by name"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="name">Sort by name</option>
          <option value="rating">Sort by rating</option>
        </select>
      </div>

      {/* kitap kartları yan yana */}
      <div className="books">
        {shownBooks.map(book => (
          <div className="book" key={book.id}>
            <img src={book.image} alt={book.name} />
            <h2>{book.name}</h2>
            <p>{book.description}</p>

            <div>
              <label>Rating: </label>
              <select
                value={book.rating}
                onChange={e => changeRating(book.id, Number(e.target.value))}
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
              </select>
              <button onClick={() => removeBook(book.id)}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
