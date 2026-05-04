interface BadgeProps {
  variant: 'not-started' | 'in-progress' | 'completed' | 'easy' | 'medium' | 'hard';
  children: React.ReactNode;
}

export function Badge({ variant, children }: BadgeProps) {
  const variants = {
    'not-started': 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 border border-gray-300',
    'in-progress': 'bg-gradient-to-r from-blue-50 to-indigo-100 text-indigo-700 border border-indigo-200 shadow-sm shadow-indigo-100',
    'completed': 'bg-gradient-to-r from-green-50 to-emerald-100 text-emerald-700 border border-emerald-200 shadow-sm shadow-emerald-100',
    'easy': 'bg-gradient-to-r from-green-50 to-emerald-100 text-emerald-700 border border-emerald-200',
    'medium': 'bg-gradient-to-r from-amber-50 to-yellow-100 text-amber-700 border border-amber-200',
    'hard': 'bg-gradient-to-r from-red-50 to-rose-100 text-rose-700 border border-rose-200',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105 ${variants[variant]}`}>
      {children}
    </span>
  );
}
