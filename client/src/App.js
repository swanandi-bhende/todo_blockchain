import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import TodoABI from './contracts/Todo.json';
import { connectWallet } from './utils/web3';

const CONTRACT_ADDRESS = "0x64B1a8A77834E510047b1442Bf230af1e0b3C073";

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const { account, signer } = await connectWallet();
        if (!account || !signer) return;

        setAccount(account);

        const todoContract = new ethers.Contract(CONTRACT_ADDRESS, TodoABI.abi, signer);
        setContract(todoContract);

        await loadTasks(todoContract);

        setInitialized(true); // Mark initialization done
      } catch (err) {
        console.error("Error connecting wallet:", err);
      }
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', init);
      init();
    }
  }, []);

  const loadTasks = async (todoContract) => {
    if (!todoContract) return;
    try {
      const userTasks = await todoContract.getTasks();
      const formatted = userTasks.map(task => ({
        id: task.id.toString(),
        content: task.content,
        completed: task.completed
      }));
      setTasks(formatted);
    } catch (err) {
      console.error("Error loading tasks:", err);
    }
  };

  const handleAddTask = async () => {
    if (!newTask.trim() || !initialized) return;
    try {
      const gasEstimate = await contract.estimateGas.createTask(newTask);
      const tx = await contract.createTask(newTask, {
        gasLimit: gasEstimate.mul(120).div(100)
      });
      await tx.wait();
      setNewTask('');
      await loadTasks(contract);
    } catch (err) {
      console.error("Error adding task:", err);
      alert(`Transaction failed: ${err.message}`);
    }
  };

  const toggleTask = async (id) => {
    if (!initialized) return;
    try {
      const gasEstimate = await contract.estimateGas.toggleCompleted(id);
      const tx = await contract.toggleCompleted(id, {
        gasLimit: gasEstimate.mul(120).div(100)
      });
      await tx.wait();
      await loadTasks(contract);
    } catch (err) {
      console.error("Error toggling task:", err);
      alert(`Transaction failed: ${err.message}`);
    }
  };

  const deleteTask = async (id) => {
    if (!initialized) return;
    try {
      const gasEstimate = await contract.estimateGas.deleteTask(id);
      const tx = await contract.deleteTask(id, {
        gasLimit: gasEstimate.mul(120).div(100)
      });
      await tx.wait();
      await loadTasks(contract);
    } catch (err) {
      console.error("Error deleting task:", err);
      alert(`Transaction failed: ${err.message}`);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Blockchain Todo</h1>
        {account ? (
          <p>Connected: {account.slice(0, 6)}...{account.slice(-4)}</p>
        ) : (
          <button onClick={connectWallet}>Connect Wallet</button>
        )}
      </header>

      <div className="task-form">
        <input
          type="text"
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          placeholder="Add new task..."
          disabled={!initialized}
        />
        <button onClick={handleAddTask} disabled={!initialized}>Add</button>
      </div>

      <ul className="task-list">
        {tasks.length > 0 ? (
          tasks.map(task => (
            <li key={task.id} className={task.completed ? 'completed' : ''}>
              <span onClick={() => initialized && toggleTask(task.id)}>{task.content}</span>
              <button onClick={() => initialized && deleteTask(task.id)}>Delete</button>
            </li>
          ))
        ) : (
          <li>{initialized ? "No tasks yet." : "Loading tasks..."}</li>
        )}
      </ul>
    </div>
  );
}

export default App;

