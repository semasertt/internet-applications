export class SearchBar { // başka dosyalar kullanabilsin diye export edilen sınıf
    constructor(container, onChange) { // new SearchBar() denince ilk burası çalışır
        this.container = container; // çizim yapılacak kutuyu sakla
        this.onChange = onChange; // arama değişince çağrılacak fonksiyonu sakla
        this.render(); // kutuyu ve menüyü ekrana çiz
    }

    render() {
        this.container.innerHTML = ""; // kutunun içini temizle

        this.nameInput = document.createElement("input"); // arama kutusu oluştur
        this.nameInput.placeholder = "Search by name"; // kutu boşken görünen yazı

        this.difficultySelect = document.createElement("select"); // açılır menü oluştur
        let difficulties = ["All", "Beginner", "Moderate", "Advanced", "OrdinaryWizardingLevel", "OneOfAKind", "Unknown"]; // zorluk seviyeleri
        for (let difficulty of difficulties) { // her zorluk için bir kere çalışır
            let option = document.createElement("option"); // menü seçeneği oluştur
            option.value = difficulty; // kodda okunan değer
            option.textContent = difficulty; // ekranda görünen yazı
            this.difficultySelect.appendChild(option); // seçeneği menüye ekle
        }

        this.nameInput.addEventListener("input", () => this.notify()); // her harf yazıldığında haber ver
        this.difficultySelect.addEventListener("change", () => this.notify()); // menüden seçim değişince haber ver

        this.container.appendChild(this.nameInput); // arama kutusunu ekrana koy
        this.container.appendChild(this.difficultySelect); // menüyü ekrana koy
    }

    notify() {
        this.onChange(this.nameInput.value, this.difficultySelect.value); // yazılan ismi ve seçilen zorluğu gönder
    }
}
