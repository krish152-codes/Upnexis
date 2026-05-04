import { X, CheckCircle, XCircle, Info } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  const styles = {
    success: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/50',
    error: 'bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/50',
    info: 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/50',
  };

  const icons = {
    success: <CheckCircle className="w-5 h-5" />,
    error: <XCircle className="w-5 h-5" />,
    info: <Info className="w-5 h-5" />,
  };

  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-6 py-4 rounded-xl backdrop-blur-sm ${styles[type]} animate-scaleIn`}>
      {icons[type]}
      <span className="font-medium">{message}</span>
      <button onClick={onClose} className="hover:opacity-80 transition-opacity ml-2">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
