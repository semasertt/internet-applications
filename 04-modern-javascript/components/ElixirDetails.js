export class ElixirDetails { // seçilen iksirin detayını çizen sınıf
    constructor(container) {
        this.container = container; // detayın çizileceği kutu
        this.container.innerHTML = "<p>Select an elixir to see details.</p>"; // başlangıç yazısı
    }

    showLoading() {
        this.container.innerHTML = "<p>Loading details...</p>"; // detay gelene kadar bekleme yazısı
    }

    showError(message) {
        this.container.innerHTML = ""; // kutuyu temizle
        let error = document.createElement("p"); // hata için paragraf oluştur
        error.className = "error"; // css te kırmızı yapmak için
        error.textContent = message; // hata mesajını yaz
        this.container.appendChild(error); // ekrana koy
    }

    addRow(label, value) { // "Effect: ..." gibi tek bir satır ekler
        let p = document.createElement("p");
        let strong = document.createElement("strong"); // başlık kalın yazılsın
        strong.textContent = label + ": ";
        p.appendChild(strong); // başlığı paragrafa koy
        p.appendChild(document.createTextNode(value || "-")); // değer yoksa - yaz
        this.container.appendChild(p); // paragrafı ekrana koy
    }

    render(elixir) {
        this.container.innerHTML = ""; // önceki detayı temizle

        let title = document.createElement("h2"); // iksirin adı için başlık
        title.textContent = elixir.name;
        this.container.appendChild(title);

        let ingredients = elixir.ingredients.map(i => i.name).join(", "); // malzeme isimlerini virgülle birleştir
        let inventors = elixir.inventors.map(i => ((i.firstName || "") + " " + (i.lastName || "")).trim()).join(", "); // mucitlerin ad soyadını birleştir

        // her bilgiyi ayrı satır olarak ekle
        this.addRow("Difficulty", elixir.difficulty);
        this.addRow("Effect", elixir.effect);
        this.addRow("Side effects", elixir.sideEffects);
        this.addRow("Characteristics", elixir.characteristics);
        this.addRow("Time", elixir.time);
        this.addRow("Manufacturer", elixir.manufacturer);
        this.addRow("Ingredients", ingredients);
        this.addRow("Inventors", inventors);
    }
}
