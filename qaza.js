import fs from "fs";
import path from "path";

import { fileURLToPath } from "url";
import { dirname } from "path";
import { json } from "stream/consumers";

const __fileName = fileURLToPath(import.meta.url)
const __dirname = dirname(__fileName)

const filePath = path.join(__dirname, "qaza.json")

function loadTasks() {
  if (!fs.existsSync(filePath)) {
    return []
  }

  const data = fs.readFileSync(filePath, "utf-8")

  if (!data.trim()) {
    return [];
  }

  try {
    return JSON.parse(data)
  } catch (error) {
    console.log(`Error occured while parsing`, error)
  }
}

function saveTasks(tasks) {
  fs.writeFileSync(filePath, JSON.stringify(tasks, null, 2))
}
const args = process.argv.slice(2)
const command = args[0]

const tasks = loadTasks();

switch (command) {
  case "add": {
    const description = args.slice(1).join(" ").replace(",", " ");
    if (!description) {
      console.log(`Give description`)
      process.exit(1)
    }

    const newTask = {
      id: tasks.length + 1,
      description,
      status: "ongoing",
      createdAt: new Date().toLocaleString(),
    }

    tasks.push(newTask)
    saveTasks(tasks);

    console.log(`Task with id ${newTask.id} named ${newTask.description} is created`)
    break;
  }

  case "list":
    if (tasks.length === 0) {
      console.log("No tasks found")
    }

    tasks.forEach(task => {
      console.log(`Task id: ${task.id}, Task's Status: ${task.status}, Task Name: ${task.description}`)
    });
    break;

  case "delete": {
    const id = JSON.parse(args[1]);
    const deleteIndex = tasks.filter(task => task.id === id)
    tasks.splice(deleteIndex, 1) // .splice removes the whole shit and the second parameter "1" jst is there to tell only remove 1
    saveTasks(tasks)
    break;
  }
  case "update": {
    const id = JSON.parse(args[1]); 
    const newDescription = args.slice(2).join(" ").replace(",", " ");
    // slice removes however much you write 1 then it will start from left and remove from 1 then 2
    const taskToUpdate = tasks.find(task => task.id === id);
    
    if (taskToUpdate) {
        taskToUpdate.description = newDescription;
        taskToUpdate.updatedAt = new Date().toLocaleString(); // Good practice for trackers
        saveTasks(tasks);
        console.log(`Task ${id} updated successfully.`);
    } else {
        console.error(`Task with ID ${id} not found.`);
    }
    break;
}
}
