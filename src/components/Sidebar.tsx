import { Music, Video, Headphones, Minimize2, Image } from 'lucide-react';
import { ConversionMode } from '../types';

interface SidebarProps {
  selectedMode: ConversionMode;
  onModeChange: (mode: ConversionMode) => void;
}

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  mode: ConversionMode;
  isActive: boolean;
  onClick: () => void;
}

function SidebarItem({ icon, label, isActive, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
        isActive
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
          : 'text-gray-400 hover:bg-gray-800 hover:text-white'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );
}

export default function Sidebar({ selectedMode, onModeChange }: SidebarProps) {
  return (
    <aside className="w-64 bg-gray-900 border-r border-gray-800 p-4 flex flex-col gap-2">
      <div className="mb-4">
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 mb-3">
          Conversion Tools
        </h2>
      </div>

      <SidebarItem
        icon={<Music className="w-5 h-5" />}
        label="Video → Audio"
        mode="video-to-audio"
        isActive={selectedMode === 'video-to-audio'}
        onClick={() => onModeChange('video-to-audio')}
      />

      <SidebarItem
        icon={<Video className="w-5 h-5" />}
        label="Video → Video"
        mode="video-to-video"
        isActive={selectedMode === 'video-to-video'}
        onClick={() => onModeChange('video-to-video')}
      />

      <SidebarItem
        icon={<Headphones className="w-5 h-5" />}
        label="Audio → Audio"
        mode="audio-to-audio"
        isActive={selectedMode === 'audio-to-audio'}
        onClick={() => onModeChange('audio-to-audio')}
      />

      <div className="border-t border-gray-800 my-2"></div>

      <SidebarItem
        icon={<Minimize2 className="w-5 h-5" />}
        label="Compress Video"
        mode="compress-video"
        isActive={selectedMode === 'compress-video'}
        onClick={() => onModeChange('compress-video')}
      />

      <SidebarItem
        icon={<Image className="w-5 h-5" />}
        label="Compress Image"
        mode="compress-image"
        isActive={selectedMode === 'compress-image'}
        onClick={() => onModeChange('compress-image')}
      />
    </aside>
  );
}
