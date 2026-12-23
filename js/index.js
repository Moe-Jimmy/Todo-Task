// ! Variables -----------------------------
const myForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const emptyState = document.querySelector("#emptyState");
const taskContainer = document.querySelector("#taskList");
const loader = document.getElementById("loadingOverlay");
let allTodos = [];
const baseUrl = "https://6b14079cfcefbeb981f434bb.mockapi.io"; // env
const myToast = Swal.mixin({
  toast: true,
  position: "bottom-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});
// ! Events ------------------------------

myForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo();
});

window.addEventListener("load", () => {
  getAllTodos();
});

taskContainer.addEventListener("click", (e) => {
  if (e.target === e.currentTarget) return;
  const deleteButton = e.target.closest(".delete-btn");
  const updateButton = e.target.closest(".complete-btn");
  const myIndex = e.target.closest("li.task-item").dataset.index;
  if (deleteButton?.dataset.role === "delete") {
    deleteTodo(allTodos[myIndex].id);
  } else if (updateButton?.dataset.role === "completeIt") {
    updateTodo(allTodos[myIndex].id, allTodos[myIndex].completed);
  }
});
// ! Functions ---------------------------

async function addTodo() {
  if (!taskInput.value.trim()) return;
  const newTodo = {
    title: taskInput.value,
    completed: false,
  };
  const response = await fetch(`${baseUrl}/api/v1/todos`, {
    method: "POST",
    body: JSON.stringify(newTodo),
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();
  myForm.reset();
  getAllTodos();
  myToast.fire({
    icon: "success",
    title: "Todo Added Sucssfully",
  });
}

async function getAllTodos() {
  try {
    toggleLoading(); // active
    const response = await fetch(`${baseUrl}/api/v1/todos`);
    if (response.ok) {
      // []
      const data = await response.json();
      allTodos = data;
      displayTodos(allTodos);
      console.log(allTodos);
    } else {
      throw new Error("Failed to Call API");
    }
  } catch (error) {
    console.log(error);
  } finally {
    toggleLoading(); // remove active
  }
}

function displayTodos(arr) {
  showEmptyState();
  changeProgress();
  let box = ``;
  for (let i = 0; i < arr.length; i++) {
    box += `
         <li class="task-item ${arr[i].completed ? "completed" : ""}" data-index="${i}">
            <span class="task-text">${arr[i].title}</span>
            <div class="task-actions">
              <button class="action-btn complete-btn" data-role="completeIt">
                <i class="fa-solid fa-check small"></i>
              </button>
              <button class="action-btn delete-btn" data-role="delete" >
                <i class="fa-solid fa-xmark small"></i>
              </button>
            </div>
          </li> 
        `;
  }
  taskContainer.innerHTML = box;
}

function showEmptyState() {
  if (allTodos.length > 0) {
    emptyState.classList.add("d-none");
  } else {
    emptyState.classList.remove("d-none");
  }
}

async function deleteTodo(id) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response = await fetch(`${baseUrl}/api/v1/todos/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        getAllTodos();
        Swal.fire({
          title: "Deleted!",
          text: "Your file has been deleted.",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  });
}

async function updateTodo(id, isCompleted) {
  const actionText = isCompleted
    ? "mark this task as active"
    : "mark this task as completed";
  const successTitle = isCompleted ? "Activated!" : "Completed!"; //
  const confirmText = isCompleted ? "Yes, active it!" : "Yes, complete it!";
  const successText = isCompleted
    ? "Your task is now active."
    : "Your task has been completed.";
  const successIcon = isCompleted ? "info" : "success";
  Swal.fire({
    title: "Are you sure?",
    text: actionText,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: confirmText,
  }).then(async (result) => {
    if (result.isConfirmed) {
      const response = await fetch(`${baseUrl}/api/v1/todos/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !isCompleted,
        }),
      });
      if (response.ok) {
        getAllTodos();
        Swal.fire({
          title: successTitle,
          text: successText,
          icon: successIcon,
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  });
}

function toggleLoading() {
  loader.classList.toggle("active");
}

function changeProgress() {
  let completedCounter = 0;

  for (let i = 0; i < allTodos.length; i++) {
    if (allTodos[i].completed) {
      completedCounter++;
    }
  }

  document.getElementById("completedCount").textContent = completedCounter;
  document.getElementById("totalCount").textContent = allTodos.length;
  document.getElementById("progressPercent").textContent = `
${Math.floor((completedCounter / allTodos.length) * 100) || 0}%
`;
  document.getElementById("progressFill").style.width = `
${Math.floor((completedCounter / allTodos.length) * 100) || 0}%
`;
}
