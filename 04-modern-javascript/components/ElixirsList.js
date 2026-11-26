export class ElixirsList{ // iksir listesini çizen sınıf
    constructor(container, onSelect){
        this.container = container; // listenin çizileceği kutu
        this.onSelect = onSelect;  // bir iksire tıklanınca çağırılacak fonksiyon
    }
    showLoading(){
        this.container.innerHTML = "<p>Loading elixirs...</p>"; // veri gelene kadar bekleme yazısı gösterir.
    }
    showError(message){ // hata mesajını gösterir
        this.container.innerHTML = ""; // kutuyu temizle
        let error = document.createElement("p"); // hata için paragraf oluştur
        error.className = "error"; // css te kırmızı yapmak için
        error.textContent = message; // hata mesajını yaz
        this.container.appendChild(error); // ekrana koy
    }
    render(elixirs){ // gelen iksirleri listeler
        this.container.innerHTML = ""; // eski listeyi temizle
        if(elixirs.length === 0){  // arama sonucu boşsa mesaj gösterir, return ile metottan çıkar
            this.container.innerHTML = "<p>No elixirs found.</p>";
            return;
        }
        let list = document.createElement("ul"); // ul liste, li listedeki her satır
        for(let elixir of elixirs){ // her iksir için bir kere çalışır
            let item = document.createElement("li"); // liste satırı oluştur
            item.textContent = elixir.name + " (" +elixir.difficulty + ")"; // iksirin adı ve zorluğunu yazar
            item.addEventListener("click", () => this.onSelect(elixir.id)); // tıklanan iksirin idsini onSelecte gönderir.
            list.appendChild(item); // satırı listeye koy
        }
        this.container.appendChild(list); // listeyi ekrana koy
    }

}
