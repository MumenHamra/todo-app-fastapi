const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const result = document.getElementById("result");
const taskList = document.getElementById("taskList");

async function updateTaskStatus(taskId, completed) {
    try {
        const response = await fetch(`/tasks/${taskId}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                completed: completed
            })
        });

        if (!response.ok) {
            result.textContent = "Could not update task";
            return false;
        }

        const data = await response.json();
        result.textContent =
            `Task "${data.task.title}" updated successfully`;

        return true;
    } catch (error) {
        console.error(error);
        result.textContent = "Connection to backend failed";
        return false;
    }
}

function displayTask(task) {
    const listItem = document.createElement("li");
    const checkbox = document.createElement("input");
    const taskTitle = document.createElement("span");

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    taskTitle.textContent = task.title;

    listItem.classList.toggle("completed", task.completed);

    checkbox.addEventListener("change", async function () {
        const updated = await updateTaskStatus(
            task.id,
            checkbox.checked
        );

        if (updated) {
            listItem.classList.toggle(
                "completed",
                checkbox.checked
            );
        } else {
            checkbox.checked = !checkbox.checked;
        }
    });

    listItem.appendChild(checkbox);
    listItem.appendChild(taskTitle);
    taskList.appendChild(listItem);
}

async function loadTasks() {
    try {
        const response = await fetch("/tasks");

        if (!response.ok) {
            result.textContent = "Could not load tasks";
            return;
        }

        const data = await response.json();
        taskList.innerHTML = "";

        data.tasks.forEach(function (task) {
            displayTask(task);
        });
    } catch (error) {
        console.error(error);
        result.textContent = "Connection to backend failed";
    }
}

loadTasks();

taskForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") {
        result.textContent = "Please enter a task";
        return;
    }

    try {

        const response = await fetch("/tasks", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title: title
            })
        });

        const data = await response.json();

       if (!response.ok) {

            result.textContent = "Could not add task";

            return;
        }

        result.textContent =
            `Task "${data.task.title}" added successfully`;

            displayTask(data.task);

            taskInput.value = "";

        }

    catch (error) {

        console.error(error);

        result.textContent =
            "Connection to backend failed";
    }
});
