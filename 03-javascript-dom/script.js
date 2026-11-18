let addButton = document.getElementById("add-book");
let books = document.getElementById("books");

function addBook(){
    let row = document.createElement("tr");
    books.appendChild(row);
    editMode(row,"","");
}

addButton.addEventListener("click",addBook);

function editMode(row, author, title){
    row.innerHTML ="";
    let authorInput =document.createElement("input");
    authorInput.value =author;
    let td1 = document.createElement("td");
    td1.appendChild(authorInput); // ınputu hücreye koy
    row.appendChild(td1);        // hücreyi satıra koy
 

    let titleInput = document.createElement("input");
    titleInput.value =title;
    let td2=document.createElement("td");
    td2.appendChild(titleInput);
    row.appendChild(td2);


    let saveButton = document.createElement("button");
    saveButton.innerText = "Save";

    let removeButton =document.createElement("button");
    removeButton.innerText ="Remove";

    saveButton.addEventListener("click",function(){
        viewMode(row,authorInput.value, titleInput.value);
    })

    removeButton.addEventListener("click", function(){
        row.remove();
    })

    let td3 = document.createElement("td");
    td3.appendChild(saveButton);
    td3.appendChild(removeButton);
    row.appendChild(td3);

}


function viewMode(row,author,title){
    row.innerHTML="";

    let td1 = document.createElement("td");
    td1.textContent = author;
    row.appendChild(td1);

    let td2 = document.createElement("td");
    td2.textContent = title;
    row.appendChild(td2);

    let editButton = document.createElement("button");
    editButton.innerText = "Edit";

    editButton.addEventListener("click",function(){
        editMode(row,author,title);
    })

    let removeButton = document.createElement("button");
    removeButton.innerText = "Remove";

    removeButton.addEventListener("click", function(){
        row.remove();
    })
    let td3 = document.createElement("td");
    td3.appendChild(editButton);
    td3.appendChild(removeButton);
    row.appendChild(td3);

}