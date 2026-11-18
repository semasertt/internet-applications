export class ElixirDetails {
    constructor(container) {
        this.container = container;
        this.container.innerHTML = "<p>Select an elixir to see details.</p>";
    }

    showLoading() {
        this.container.innerHTML = "<p>Loading details...</p>";
    }

    showError(message) {
        this.container.innerHTML = "";
        let error = document.createElement("p");
        error.className = "error";
        error.textContent = message;
        this.container.appendChild(error);
    }

    addRow(label, value) {
        let p = document.createElement("p");
        let strong = document.createElement("strong");
        strong.textContent = label + ": ";
        p.appendChild(strong);
        p.appendChild(document.createTextNode(value || "-"));
        this.container.appendChild(p);
    }

    render(elixir) {
        this.container.innerHTML = "";

        let title = document.createElement("h2");
        title.textContent = elixir.name;
        this.container.appendChild(title);

        let ingredients = elixir.ingredients.map(i => i.name).join(", ");
        let inventors = elixir.inventors.map(i => i.firstName + " " + i.lastName).join(", ");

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
