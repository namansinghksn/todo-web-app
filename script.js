// =======================================================
// TASKFLOW
// Productivity Dashboard
// =======================================================

// -------------------------------
// DOM Elements
// -------------------------------

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");
const taskCategory = document.getElementById("taskCategory");

const addTaskBtn = document.getElementById("addTaskBtn");

const taskList = document.getElementById("taskList");

const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressPercent = document.getElementById("progressPercent");
const progressBar = document.getElementById("progressBar");

const themeToggle = document.getElementById("themeToggle");

const todayDate = document.getElementById("todayDate");
const clock = document.getElementById("clock");

// -------------------------------
// App State
// -------------------------------

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// =======================================================
// Date
// =======================================================

function updateDate(){

    const today = new Date();

    todayDate.textContent =
        today.toLocaleDateString("en-US",{

            weekday:"long",

            month:"long",

            day:"numeric",

            year:"numeric"

        });

}

updateDate();

// =======================================================
// Clock
// =======================================================

function updateClock(){

    const now = new Date();

    clock.textContent =
        now.toLocaleTimeString([],{

            hour:"2-digit",

            minute:"2-digit"

        });

}

updateClock();

setInterval(updateClock,1000);

// =======================================================
// Theme
// =======================================================

if(localStorage.getItem("theme")==="light"){

    document.body.classList.add("light");

    themeToggle.innerHTML =
    '<i class="bi bi-sun-fill"></i>';

}

themeToggle.addEventListener("click",()=>{

    document.body.classList.toggle("light");

    if(document.body.classList.contains("light")){

        localStorage.setItem("theme","light");

        themeToggle.innerHTML =
        '<i class="bi bi-sun-fill"></i>';

    }

    else{

        localStorage.setItem("theme","dark");

        themeToggle.innerHTML =
        '<i class="bi bi-moon-stars-fill"></i>';

    }

});

// =======================================================
// Save
// =======================================================

function saveTasks(){

    localStorage.setItem(

        "tasks",

        JSON.stringify(tasks)

    );

}

// =======================================================
// Statistics
// =======================================================

function updateStats(){

    const total = tasks.length;

    const completed =
        tasks.filter(task=>task.completed).length;

    const pending =
        total-completed;

    const percent =
        total===0
        ?0
        :Math.round((completed/total)*100);

    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    pendingTasks.textContent = pending;

    progressPercent.textContent =
        percent+"%";

    progressBar.style.width =
        percent+"%";

}

// =======================================================
// Empty State
// =======================================================

function updateEmptyState(){

    if(tasks.length===0){

        emptyState.style.display="flex";

    }

    else{

        emptyState.style.display="none";

    }

}

// =======================================================
// Render
// =======================================================

function renderTasks(){

    taskList.innerHTML="";

    tasks.forEach((task,index)=>{

        taskList.innerHTML+=`

<div class="task">

<div class="task-top">

<div>

<div class="task-title">

<input
type="checkbox"

${task.completed ? "checked" : ""}

onclick="toggleTask(${index})">

<div>

<h3>

${task.title}

</h3>

<p>

${task.description || "No description"}

</p>

</div>

</div>

<div class="task-meta">

<span class="badge ${task.priority.toLowerCase()}">

${task.priority}

</span>

<span class="badge category">

${task.category}

</span>

<span class="badge date">

${task.date || "No Date"}

</span>

</div>

</div>

<div class="task-actions">

<button
class="icon-btn"

onclick="editTask(${index})">

<i class="bi bi-pencil"></i>

</button>

<button
class="icon-btn"

onclick="deleteTask(${index})">

<i class="bi bi-trash"></i>

</button>

</div>

</div>

</div>

`;

    });

    updateStats();

    updateEmptyState();

}

renderTasks();

// =======================================================
// ADD TASK
// =======================================================

addTaskBtn.addEventListener("click", addTask);

taskTitle.addEventListener("keypress", function(e){

    if(e.key==="Enter"){

        addTask();

    }

});

function addTask(){

    const title = taskTitle.value.trim();

    if(title===""){

        alert("Please enter a task title.");

        taskTitle.focus();

        return;

    }

    const task={

        id:Date.now(),

        title:title,

        description:taskDescription.value.trim(),

        date:taskDate.value,

        priority:taskPriority.value,

        category:taskCategory.value,

        completed:false,

        pinned:false,

        created:new Date().toLocaleString()

    };

    tasks.unshift(task);

    saveTasks();

    renderTasks();

    clearInputs();

}

// =======================================================
// CLEAR INPUTS
// =======================================================

function clearInputs(){

    taskTitle.value="";

    taskDescription.value="";

    taskDate.value="";

    taskPriority.selectedIndex=0;

    taskCategory.selectedIndex=0;

}

// =======================================================
// COMPLETE TASK
// =======================================================

function toggleTask(index){

    tasks[index].completed=!tasks[index].completed;

    saveTasks();

    renderTasks();

    checkCompletion();

}

// =======================================================
// DELETE TASK
// =======================================================

function deleteTask(index){

    if(confirm("Delete this task?")){

        tasks.splice(index,1);

        saveTasks();

        renderTasks();

    }

}

// =======================================================
// EDIT TASK
// =======================================================

function editTask(index){

    const task=tasks[index];

    taskTitle.value=task.title;

    taskDescription.value=task.description;

    taskDate.value=task.date;

    taskPriority.value=task.priority;

    taskCategory.value=task.category;

    tasks.splice(index,1);

    saveTasks();

    renderTasks();

    taskTitle.focus();

}

// =======================================================
// SEARCH
// =======================================================

const searchTask=document.getElementById("searchTask");

searchTask.addEventListener("keyup",()=>{

    const value=searchTask.value.toLowerCase();

    document.querySelectorAll(".task").forEach(card=>{

        card.style.display=

        card.innerText.toLowerCase().includes(value)

        ?"block"

        :"none";

    });

});

// =======================================================
// FILTERS
// =======================================================

const filterButtons=document.querySelectorAll(".filter-btn");

filterButtons.forEach(btn=>{

    btn.addEventListener("click",()=>{

        filterButtons.forEach(b=>b.classList.remove("active"));

        btn.classList.add("active");

        applyFilter(btn.dataset.filter);

    });

});

function applyFilter(filter){

    const cards=document.querySelectorAll(".task");

    cards.forEach((card,index)=>{

        const task=tasks[index];

        let show=true;

        switch(filter){

            case "completed":

                show=task.completed;

            break;

            case "pending":

                show=!task.completed;

            break;

            case "high":

                show=task.priority==="High";

            break;

            case "today":

                show=task.date===new Date().toISOString().split("T")[0];

            break;

        }

        card.style.display=show?"block":"none";

    });

}

// =======================================================
// CLEAR COMPLETED
// =======================================================

document
.getElementById("clearCompleted")
.addEventListener("click",()=>{

    if(confirm("Delete all completed tasks?")){

        tasks=tasks.filter(task=>!task.completed);

        saveTasks();

        renderTasks();

    }

});

// =======================================================
// ALL TASKS COMPLETED
// =======================================================

function checkCompletion(){

    if(

        tasks.length>0 &&

        tasks.every(task=>task.completed)

    ){

        setTimeout(()=>{

            alert("🎉 Awesome! All tasks completed.");

        },300);

    }

}

// =======================================================
// EXPORT JSON
// =======================================================

function exportTasks(){

    const data=

    JSON.stringify(tasks,null,2);

    const blob=

    new Blob([data],{

        type:"application/json"

    });

    const url=

    URL.createObjectURL(blob);

    const a=

    document.createElement("a");

    a.href=url;

    a.download="tasks.json";

    a.click();

}

// =======================================================
// IMPORT JSON
// =======================================================

function importTasks(file){

    const reader=new FileReader();

    reader.onload=e=>{

        tasks=

        JSON.parse(e.target.result);

        saveTasks();

        renderTasks();

    };

    reader.readAsText(file);

}