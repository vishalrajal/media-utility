import { FolderOpen } from 'lucide-react';

interface OutputPathSelectorProps {
  path: string;
  onPathChange: (path: string) => void;
}

export default function OutputPathSelector({ path, onPathChange }: OutputPathSelectorProps) {
  const handleBrowse = () => {
    onPathChange('/path/to/output');
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        Output Location
      </label>
      <div className="flex gap-2">
        <input
          type="text"
          value={path}
          onChange={(e) => onPathChange(e.target.value)}
          placeholder="Choose output location..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
        <button
          onClick={handleBrowse}
          className="px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <FolderOpen className="w-5 h-5 text-gray-400" />
        </button>
      </div>
    </div>
  );
}
