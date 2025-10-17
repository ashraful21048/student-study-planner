import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";
import { getDatabase, ref, push, set, onValue, remove, update } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAYSSEyZruff0aZ_uR9esj3BzqMVJ8Lhls",
  authDomain: "study-planner-c7772.firebaseapp.com",
  databaseURL: "https://study-planner-c7772-default-rtdb.firebaseio.com/",
  projectId: "study-planner-c7772",
  storageBucket: "study-planner-c7772.appspot.com",
  messagingSenderId: "911103400133",
  appId: "1:911103400133:web:7b863caf83ed794071f8ac"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

let uid = null;
const taskList = document.getElementById("taskList");

// Auth state
onAuthStateChanged(auth, (user) => {
  if (user) {
    uid = user.uid;
    localStorage.setItem("uid", uid);
    fetchTasks();
  } else {
    uid = null;
    localStorage.removeItem("uid");
  }
});

// Logout
window.logout = async () => {
  await signOut(auth);
  localStorage.removeItem("uid");
  window.location = "index.html";
};

// Add Task
window.addTask = () => {
  if (!uid) return alert("Login first!");

  const task = document.getElementById("task").value;
  const marks = document.getElementById("marks").value;
  const priority = document.getElementById("priority").value;
  const deadline = document.getElementById("deadline").value;

  if (!task || !marks || !priority || !deadline)
    return alert("Fill all fields!");

  const taskRef = push(ref(db, "tasks/" + uid));
  set(taskRef, {
    task,
    marks: Number(marks),
    priority: Number(priority),
    deadline,
    completed: false
  });

  document.getElementById("task").value = "";
  document.getElementById("marks").value = "";
  document.getElementById("priority").value = "";
  document.getElementById("deadline").value = "";
};

// Fetch Tasks
// Fetch Tasks
function fetchTasks(){
  if(!uid || !taskList) return;
  const tasksRef = ref(db,"tasks/"+uid);

  onValue(tasksRef, (snapshot)=>{
    taskList.innerHTML = "";
    const tasks = snapshot.val();
    if(!tasks) return;

    const taskArr = Object.entries(tasks).map(([id, t]) => ({id, ...t}));

    const todayStr = new Date().toISOString().slice(0,10);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate()+1);
    const tomorrowStr = tomorrow.toISOString().slice(0,10);

    // Multi-level sorting function
    function sortTasks(arr){
      return arr.sort((a,b)=>{
        if(b.priority !== a.priority) return b.priority - a.priority; // priority DESC
        return b.marks - a.marks; // same priority → marks DESC
      });
    }

    // 1️⃣ Today tasks
    const todayTasks = sortTasks(taskArr.filter(t => t.deadline === todayStr));

    // 2️⃣ Tomorrow tasks
    const tomorrowTasks = sortTasks(taskArr.filter(t => t.deadline === tomorrowStr));

    // 3️⃣ Rest tasks
    const restTasks = sortTasks(taskArr.filter(t => t.deadline !== todayStr && t.deadline !== tomorrowStr));

    // Combine all
    const sortedTasks = [...todayTasks, ...tomorrowTasks, ...restTasks];

    // Render tasks
    sortedTasks.forEach((t)=>{
      const li = document.createElement("li");
      li.innerHTML = `
        <span>${t.task} | Marks: ${t.marks} | Priority: ${t.priority} | Deadline: ${t.deadline}</span>
        <button class="delete-btn" onclick="deleteTask('${t.id}')">Delete</button>
        <button class="complete-btn" onclick="completeTask('${t.id}')">Complete</button>
       
      `;
      taskList.appendChild(li);
    });
  });
}


// Delete Task
window.deleteTask = (taskId) => {
  if (!uid) return;
  remove(ref(db, "tasks/" + uid + "/" + taskId));
};

// Mark Completed
window.completeTask = (taskId) => {
  if (!uid) return;
   remove(ref(db, "tasks/" + uid + "/" + taskId));
};
