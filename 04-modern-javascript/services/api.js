const BASE_URL = "https://wizard-world-api.herokuapp.com"; // api nin ana adresi

export class ApiService { // export sınıfı dışarıdan erişilebilir hale getirir
    async getElixirs() { // içinde beklemeli işler (internet isteği) olduğunu söyler, await kullanmak için şart
        let response = await fetch(BASE_URL + "/Elixirs"); // fetch adrese istek atar, await cevabı bekler
        if (!response.ok) { // istek başarılı değilse
            throw new Error("Could not load elixirs (status " + response.status + ")"); // hata fırlat
        }
        return await response.json(); // cevabı json a çevirip döndür
    }

    async getElixir(id) { // tek bir iksiri getirir
        let response = await fetch(BASE_URL + "/Elixirs/" + id); // adresin sonuna id eklenir
        if (!response.ok) { // istek başarılı değilse
            throw new Error("Could not load elixir details (status " + response.status + ")"); // hata fırlat
        }
        return await response.json(); // iksirin detayını döndür
    }
}
