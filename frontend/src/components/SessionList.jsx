import { useState } from "react";
import { createSession, deleteSession, restartSession } from "../api.js";

export default function SessionList({ sessions, activeSession, onSelect, onRefresh }) {
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setLoading(true);
    try {
      const s = await createSession(newName.trim());
      onRefresh();
      onSelect(s);
      setShowNew(false);
      setNewName("");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await deleteSession(id);
    onRefresh();
  };

  const handleRestart = async (e, id) => {
    e.stopPropagation();
    await restartSession(id);
    onRefresh();
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 border-r border-gray-700">
      <div className="p-3 border-b border-gray-700">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Sessions</div>
        <button
          onClick={() => setShowNew(true)}
          className="w-full py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg transition-colors"
        >
          + New Session
        </button>
      </div>

      {showNew && (
        <div className="p-3 border-b border-gray-700 bg-gray-800">
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="Session name..."
            className="w-full bg-gray-700 text-white text-sm px-3 py-1.5 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 mb-2"
          />
          <div className="flex gap-2">
            <button
              onClick={handleCreate}
              disabled={loading}
              className="flex-1 py-1 text-xs bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg"
            >
              {loading ? "Creating..." : "Create"}
            </button>
            <button
              onClick={() => { setShowNew(false); setNewName(""); }}
              className="flex-1 py-1 text-xs bg-gray-700 hover:bg-gray-600 text-white rounded-lg"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {sessions.length === 0 && (
          <div className="p-4 text-sm text-gray-500 text-center">No sessions yet</div>
        )}
        {sessions.map((s) => (
          <div
            key={s.id}
            onClick={() => onSelect(s)}
            className={`p-3 cursor-pointer border-b border-gray-800 hover:bg-gray-800 transition-colors ${
              activeSession?.id === s.id ? "bg-gray-800 border-l-2 border-l-indigo-500" : ""
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-white truncate flex-1 mr-2">{s.name}</span>
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  s.status === "running" ? "bg-green-400" : "bg-gray-500"
                }`}
              />
            </div>
            <div className="flex gap-1 mt-2">
              <button
                onClick={(e) => handleRestart(e, s.id)}
                className="text-xs px-2 py-0.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded"
              >
                Restart
              </button>
              <button
                onClick={(e) => handleDelete(e, s.id)}
                className="text-xs px-2 py-0.5 bg-red-900 hover:bg-red-800 text-red-300 rounded"
              >
                Stop
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
