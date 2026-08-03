









const addButton = document.getElementById("addBtn");
const taskInput = document.getElementById("taskInput");
const result = document.getElementById("result");
addButton.addEventListener("click", function() {

    const task = taskInput.value;  

   
    
    fetch("/tasks", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: task
        })
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            result.textContent = data.message;
            taskInput.value = "";
        })
        .catch(function (error) {
            console.error("Error:", error);
        });
    
});