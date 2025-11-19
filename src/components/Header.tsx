import { Film } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center gap-3">
      <Film className="w-6 h-6 text-blue-500" />
      <h1 className="text-xl font-semibold text-white">MediaConvert Pro</h1>
    </header>
  );
}
