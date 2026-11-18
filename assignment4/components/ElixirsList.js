export class ElixirsList {
    constructor(container, onSelect) {
        this.container = container;
        this.onSelect = onSelect;
    }

    showLoading() {
        this.container.innerHTML = "<p>Loading elixirs...</p>";
    }

    showError(message) {
        this.container.innerHTML = "";
        let error = document.createElement("p");
        error.className = "error";
        error.textContent = message;
        this.container.appendChild(error);
    }

    render(elixirs) {
        this.container.innerHTML = "";

        if (elixirs.length === 0) {
            this.container.innerHTML = "<p>No elixirs found.</p>";
            return;
        }

        let list = document.createElement("ul");
        for (let elixir of elixirs) {
            let item = document.createElement("li");
            item.textContent = elixir.name + " (" + elixir.difficulty + ")";
            item.addEventListener("click", () => this.onSelect(elixir.id));
            list.appendChild(item);
        }
        this.container.appendChild(list);
    }
}
