import {ApiService} from "./services/api.js"
import { SearchBar } from "./components/SearchBar.js"
import {ElixirsList} from "./components/ElixirsList.js"
import { ElixirDetails } from "./components/ElixirDetails.js"

class App{
    constructor(){
        this.api = new ApiService(); // sınıfta bir nesne oluşturur.
        this.elixirs = []; // gelen iksirleri saklayacağımız boş liste.

        this.searchBar = new SearchBar(
            document.getElementById("search-bar"), 
            (name,difficulty) => this.filter(name, difficulty)  
        );

        this.list = new ElixirsList(
            document.getElementById("elixirs-list"),
            (id) => this.showDetails(id)
        );
        this.details = new ElixirDetails(
            document.getElementById("elixir-details")
        );
    }
    async start(){
        this.list.showLoading();
        try{
            this.elixirs = await this.api.getElixirs();
            this.list.render(this.elixirs);
        }catch(error){
            this.list.showError(error.message);
        }
    }
    filter(name, difficulty){
        let result = this.elixirs.filter(elixir => {
            let nameMatch = elixir.name.toLowerCase().includes(name.toLowerCase());
            let difficultyMatch = difficulty === "All" || elixir.difficulty === difficulty;
            return nameMatch && difficultyMatch;
        });
        this.list.render(result);
    }
    async showDetails(id){
        this.details.showLoading();
        try{
            let elixir = await this.api.getElixir(id);
            this.details.render(elixir);
        }catch(error){
            this.details.showError(error.message);
        }
    }
}

let app = new App();
app.start();