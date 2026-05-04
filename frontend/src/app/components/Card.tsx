interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  gradient?: boolean;
}

export function Card({ children, className = '', hover = false, gradient = false }: CardProps) {
  const baseStyles = 'bg-card border border-border rounded-2xl p-6 shadow-lg transition-all duration-300 animate-fadeIn';
  const hoverStyles = hover ? 'hover-lift cursor-pointer hover:border-primary/30' : '';
  const gradientStyles = gradient ? 'bg-gradient-to-br from-white to-primary/5 border-primary/20' : '';

  return (
    <div className={`${baseStyles} ${hoverStyles} ${gradientStyles} ${className}`}>
      {children}
    </div>
  );
}
