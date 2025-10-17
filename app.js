// app.js
const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const admin = require("firebase-admin");

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// Firebase admin init (serviceAccountKey.json download from Firebase)
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://<YOUR-FIREBASE-PROJECT>.firebaseio.com"
});

// Simple API for tasks
let tasksDB = {}; // {uid: [{task, marks, priority, deadline}]}

app.post("/addTask", (req, res) => {
  const { uid, task, marks, priority, deadline } = req.body;
  if (!tasksDB[uid]) tasksDB[uid] = [];
  tasksDB[uid].push({ task, marks, priority, deadline });
  res.json({ success: true });
});

app.get("/tasks/:uid", (req, res) => {
  const uid = req.params.uid;
  if (!tasksDB[uid]) tasksDB[uid] = [];
  // sort by priority DESC
  const sortedTasks = tasksDB[uid].sort((a,b)=> b.priority - a.priority);
  res.json(sortedTasks);
});

app.post("/deleteTask", (req, res) => {
  const { uid, index } = req.body;
  if (tasksDB[uid]) {
    tasksDB[uid].splice(index, 1);
  }
  res.json({ success: true });
});

app.listen(3000, () => console.log("Server running at http://localhost:3000"));
