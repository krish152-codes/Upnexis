import { Button } from './Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center bg-gradient-to-br from-white to-indigo-50/30 rounded-3xl border-2 border-dashed border-indigo-200 shadow-lg">
      <div className="mb-8 text-indigo-400 opacity-70">
        {icon}
      </div>
      <h3 className="mb-3 text-foreground bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{title}</h3>
      <p className="mb-8 text-muted-foreground max-w-md leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="gradient">{actionLabel}</Button>
      )}
    </div>
  );
}
