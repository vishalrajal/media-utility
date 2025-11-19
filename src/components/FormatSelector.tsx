import { ChevronDown } from 'lucide-react';

interface FormatSelectorProps {
  label: string;
  formats: string[];
  selectedFormat: string;
  onFormatChange: (format: string) => void;
}

export default function FormatSelector({
  label,
  formats,
  selectedFormat,
  onFormatChange,
}: FormatSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label}
      </label>
      <div className="relative">
        <select
          value={selectedFormat}
          onChange={(e) => onFormatChange(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white appearance-none cursor-pointer hover:border-gray-600 focus:outline-none focus:border-blue-500 transition-colors"
        >
          {formats.map((format) => (
            <option key={format} value={format}>
              {format.toUpperCase()}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
}
