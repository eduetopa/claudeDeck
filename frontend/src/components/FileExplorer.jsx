import { useEffect, useState } from "react";
import { listFiles, uploadFile } from "../api.js";

function buildTree(files) {
  const root = {};
  for (const f of files) {
    const parts = f.path.split("/");
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!node[parts[i]]) node[parts[i]] = {};
      node = node[parts[i]];
    }
    node[parts[parts.length - 1]] = { __file: f };
  }
  return root;
}

function TreeNode({ name, node, depth, onSelect }) {
  const [open, setOpen] = useState(depth < 1);
  const isFile = node.__file !== undefined;

  if (isFile) {
    return (
      <div
        onClick={() => onSelect(node.__file)}
        className="flex items-center gap-1.5 px-2 py-1 hover:bg-gray-800 cursor-pointer text-gray-300 hover:text-white"
        style={{ paddingLeft: `${8 + depth * 12}px` }}
      >
        <span className="text-gray-500 text-xs">📄</span>
        <span className="text-xs truncate">{name}</span>
      </div>
    );
  }

  const children = Object.entries(node).sort(([a, av], [b, bv]) => {
    const aIsDir = !av.__file;
    const bIsDir = !bv.__file;
    if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
    return a.localeCompare(b);
  });

  return (
    <div>
      <div
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2 py-1 hover:bg-gray-800 cursor-pointer text-gray-400"
        style={{ paddingLeft: `${8 + depth * 12}px` }}
      >
        <span className="text-xs">{open ? "▾" : "▸"}</span>
        <span className="text-xs font-medium">{name}</span>
      </div>
      {open && children.map(([k, v]) => (
        <TreeNode key={k} name={k} node={v} depth={depth + 1} onSelect={onSelect} />
      ))}
    </div>
  );
}

export default function FileExplorer({ onSelect }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const f = await listFiles();
      setFiles(f);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadFile(file.name, file);
      await load();
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const tree = buildTree(files);

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <div className="px-3 py-2 border-b border-gray-800 flex items-center justify-between bg-gray-900">
        <span className="text-sm font-medium text-white">Files</span>
        <div className="flex items-center gap-2">
          <button onClick={load} className="text-xs text-indigo-400 hover:text-indigo-300">Refresh</button>
          <label className="text-xs text-indigo-400 hover:text-indigo-300 cursor-pointer">
            {uploading ? "Uploading..." : "Upload"}
            <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-thin py-1">
        {loading ? (
          <div className="text-center text-gray-500 text-sm py-4">Loading...</div>
        ) : files.length === 0 ? (
          <div className="text-center text-gray-500 text-sm py-4">No files found</div>
        ) : (
          Object.entries(tree).sort(([a, av], [b, bv]) => {
            const aIsDir = !av.__file;
            const bIsDir = !bv.__file;
            if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
            return a.localeCompare(b);
          }).map(([k, v]) => (
            <TreeNode key={k} name={k} node={v} depth={0} onSelect={onSelect} />
          ))
        )}
      </div>
    </div>
  );
}
