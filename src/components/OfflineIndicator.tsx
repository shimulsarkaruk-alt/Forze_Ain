import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 inline-flex items-center gap-2 rounded-full clay-yellow px-4 py-2 text-xs font-semibold text-[#6F5414]"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#9A7218] shrink-0" />
      <span>অফলাইন মোড — সংরক্ষিত ক্লাস ও নোটস চালু আছে</span>
    </div>
  );
}
