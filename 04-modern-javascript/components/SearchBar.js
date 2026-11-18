export class SearchBar {
    constructor(container, onChange) {
        this.container = container;
        this.onChange = onChange;
        this.render();
    }

    render() {
        this.container.innerHTML = "";

        this.nameInput = document.createElement("input");
        this.nameInput.placeholder = "Search by name";

        this.difficultySelect = document.createElement("select");
        let difficulties = ["All", "Beginner", "Moderate", "Advanced", "OrdinaryWizardingLevel", "OneOfAKind", "Unknown"];
        for (let difficulty of difficulties) {
            let option = document.createElement("option");
            option.value = difficulty;
            option.textContent = difficulty;
            this.difficultySelect.appendChild(option);
        }

        this.nameInput.addEventListener("input", () => this.notify());
        this.difficultySelect.addEventListener("change", () => this.notify());

        this.container.appendChild(this.nameInput);
        this.container.appendChild(this.difficultySelect);
    }

    notify() {
        this.onChange(this.nameInput.value, this.difficultySelect.value);
    }
}
