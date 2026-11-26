import {ApiService} from "./services/api.js" // veri çeken sınıfı içeri al
import { SearchBar } from "./components/SearchBar.js" // arama alanı
import {ElixirsList} from "./components/ElixirsList.js" // iksir listesi
import { ElixirDetails } from "./components/ElixirDetails.js" // iksir detayı

class App{ // her şeyi birbirine bağlayan sınıf
    constructor(){ // new App() denince ilk burası çalışır
        this.api = new ApiService(); // sınıfta bir nesne oluşturur.
        this.elixirs = []; // gelen iksirleri saklayacağımız boş liste.

        this.searchBar = new SearchBar( // arama kutusunu ve menüyü oluştur
            document.getElementById("search-bar"), // çizileceği kutu
            (name,difficulty) => this.filter(name, difficulty) // arama değişince filtrele
        );

        this.list = new ElixirsList( // listeyi oluştur
            document.getElementById("elixirs-list"), // çizileceği kutu
            (id) => this.showDetails(id) // iksire tıklanınca detayı göster
        );
        this.details = new ElixirDetails( // detay alanını oluştur
            document.getElementById("elixir-details") // çizileceği kutu
        );
    }
    async start(){ // uygulama açılınca iksirleri yükler
        this.list.showLoading(); // bekleme yazısını göster
        try{ // hata çıkabilecek kod
            this.elixirs = await this.api.getElixirs(); // iksirleri çek ve sakla
            this.list.render(this.elixirs); // listeyi ekrana çiz
        }catch(error){ // hata olursa burası çalışır
            this.list.showError(error.message); // hata mesajını göster
        }
    }
    filter(name, difficulty){ // isme ve zorluğa göre listeyi süzer
        let result = this.elixirs.filter(elixir => { // her iksire tek tek bak
            let nameMatch = elixir.name.toLowerCase().includes(name.toLowerCase()); // isimde yazılan geçiyor mu (büyük küçük harf fark etmez)
            let difficultyMatch = difficulty === "All" || elixir.difficulty === difficulty; // All seçili ya da zorluk aynı mı
            return nameMatch && difficultyMatch; // ikisi de doğruysa listede kalır
        });
        this.list.render(result); // sonucu ekrana çiz
    }
    async showDetails(id){ // tıklanan iksirin detayını gösterir
        this.details.showLoading(); // bekleme yazısını göster
        try{
            let elixir = await this.api.getElixir(id); // seçilen iksiri çek
            this.details.render(elixir); // detayı ekrana çiz
        }catch(error){
            this.details.showError(error.message); // hata mesajını göster
        }
    }
}

let app = new App(); // uygulamayı oluştur
app.start(); // uygulamayı çalıştır
