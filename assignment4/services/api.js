const BASE_URL = "https://wizard-world-api.herokuapp.com";

export class ApiService {
    async getElixirs() {
        let response = await fetch(BASE_URL + "/Elixirs");
        if (!response.ok) {
            throw new Error("Could not load elixirs (status " + response.status + ")");
        }
        return await response.json();
    }

    async getElixir(id) {
        let response = await fetch(BASE_URL + "/Elixirs/" + id);
        if (!response.ok) {
            throw new Error("Could not load elixir details (status " + response.status + ")");
        }
        return await response.json();
    }
}
