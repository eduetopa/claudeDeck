import { useEffect, useState } from "react";
import { getSessions } from "./api.js";
import SessionList from "./components/SessionList.jsx";
import ChatWindow from "./components/ChatWindow.jsx";
import TerminalView from "./components/TerminalView.jsx";
import DiffViewer from "./components/DiffViewer.jsx";
import FileExplorer from "./components/FileExplorer.jsx";
import FileViewer from "./components/FileViewer.jsx";

const RIGHT_TABS = ["terminal", "files", "diff"];

export default function App() {
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [rightTab, setRightTab] = useState("terminal");
  const [selectedFile, setSelectedFile] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showRight, setShowRight] = useState(false);

  const loadSessions = async () => {
    const s = await getSessions();
    setSessions(s);
  };

  useEffect(() => {
    loadSessions();
    const interval = setInterval(loadSessions, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSelectFile = (file) => {
    setSelectedFile(file);
    setRightTab("files");
    setShowRight(true);
  };

  const handleSelectSession = (s) => {
    setActiveSession(s);
    setShowSidebar(false);
  };

  return (
    <div className="flex h-full relative overflow-hidden">
      {/* Mobile overlay */}
      {showSidebar && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setShowSidebar(false)}
        />
      )}

      {/* Left sidebar */}
      <div
        className={`
          fixed lg:relative inset-y-0 left-0 z-30 w-64
          transform transition-transform duration-200 ease-in-out
          ${showSidebar ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0 lg:w-56 lg:flex-shrink-0
        `}
      >
        <SessionList
          sessions={sessions}
          activeSession={activeSession}
          onSelect={handleSelectSession}
          onRefresh={loadSessions}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top nav bar */}
        <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-800 bg-gray-900 flex-shrink-0">
          <button
            onClick={() => setShowSidebar(true)}
            className="lg:hidden text-gray-400 hover:text-white p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="text-white font-semibold text-sm flex-1">Claude Code</span>
          <div className="flex gap-1">
            {RIGHT_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setRightTab(tab);
                  setShowRight(true);
                  if (tab === "files") setSelectedFile(null);
                }}
                className={`text-xs px-2 py-1 rounded-lg transition-colors capitalize ${
                  showRight && rightTab === tab
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
            {showRight && (
              <button
                onClick={() => setShowRight(false)}
                className="text-xs px-2 py-1 rounded-lg bg-gray-800 text-gray-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Chat + Right panel */}
        <div className="flex-1 flex overflow-hidden">
          {/* Chat window */}
          <div className={`flex flex-col ${showRight ? "flex-1 min-w-0 hidden lg:flex" : "flex-1 min-w-0"}`}>
            <ChatWindow session={activeSession} />
          </div>

          {/* Mobile: show right panel full-width when open */}
          {showRight && (
            <div className="flex-1 flex flex-col lg:w-96 lg:flex-none lg:border-l lg:border-gray-800 min-w-0">
              {/* Tab bar */}
              <div className="flex border-b border-gray-800 bg-gray-900 flex-shrink-0">
                <button
                  onClick={() => setShowRight(false)}
                  className="lg:hidden text-gray-400 hover:text-white px-3 py-2 border-r border-gray-800"
                >
                  ←
                </button>
                {RIGHT_TABS.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => {
                      setRightTab(tab);
                      if (tab === "files") setSelectedFile(null);
                    }}
                    className={`px-3 py-2 text-xs capitalize transition-colors border-b-2 ${
                      rightTab === tab
                        ? "text-white border-indigo-500"
                        : "text-gray-400 hover:text-white border-transparent"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Panel content */}
              <div className="flex-1 overflow-hidden">
                {rightTab === "terminal" && <TerminalView session={activeSession} />}
                {rightTab === "diff" && <DiffViewer />}
                {rightTab === "files" && (
                  selectedFile
                    ? <FileViewer file={selectedFile} onClose={() => setSelectedFile(null)} />
                    : <FileExplorer onSelect={handleSelectFile} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
