// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Todo {
    struct Task {
        uint id;
        string content;
        bool completed;
    }

    mapping(address => Task[]) private userTasks;
    mapping(address => uint) public taskCount;

    event TaskCreated(uint id, string content, bool completed);
    event TaskCompleted(uint id, bool completed);
    event TaskDeleted(uint id);

    // Add new task
    function createTask(string memory _content) public {
        uint taskId = taskCount[msg.sender];
        userTasks[msg.sender].push(Task(taskId, _content, false));
        taskCount[msg.sender]++;
        emit TaskCreated(taskId, _content, false);
    }

    // Toggle task completion
    function toggleCompleted(uint _id) public {
        require(_id < taskCount[msg.sender], "Task doesn't exist");
        Task storage task = userTasks[msg.sender][_id];
        task.completed = !task.completed;
        emit TaskCompleted(_id, task.completed);
    }

    // Delete task (now correctly shifting the array)
    function deleteTask(uint _id) public {
        require(_id < taskCount[msg.sender], "Task doesn't exist");

        Task[] storage tasks = userTasks[msg.sender];

        for (uint i = _id; i < tasks.length - 1; i++) {
            tasks[i] = tasks[i + 1];
            tasks[i].id = i;
        }

        tasks.pop();
        taskCount[msg.sender]--;

        emit TaskDeleted(_id);
    }

    // Get all tasks for user
    function getTasks() public view returns (Task[] memory) {
        return userTasks[msg.sender];
    }
}
