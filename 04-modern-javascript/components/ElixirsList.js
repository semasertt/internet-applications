export class ElixirsList{
    constructor(container, onSelect){
        this.container = container;
        this.onSelect = onSelect;  // bir iksire tıklanınca çağırılacak fonksiyon
    }
    showLoading(){
        this.container.innerHTML = "<p>Loading elixirs...</p>";
    } // veri gelene akdar bekleme yazısı gösterir.
    showError(message){
        this.container.innerHTML = "";
        let error = document.createElement("p");
        error.className = "error";
        error.textContent = message;
        this.container.appendChild(error);
    }
    render(elixirs){
        this.container.innerHTML = "";
        if(elixirs.length === 0){  // arama sonucu boşsamesaj gönderir return ile metottan çıkar
            this.container.innerHTML = "<p>No elixirs found.</p>";
            return;
        }
        let list = document.createElement("ul"); // ul liste li listedki her satır
        for(let elixir of elixirs){
            let item = document.createElement("li");
            item.textContent = elixir.name + " (" +elixir.difficulty + ")"; // iksirin adı ve zoruluğunu yazar
            item.addEventListener("click", () => this.onSelect(elixir.id)); // tıklanan iksiirn idsini onSelecte gönderir.
            list.appendChild(item);
        }
        this.container.appendChild(list);
    }

}