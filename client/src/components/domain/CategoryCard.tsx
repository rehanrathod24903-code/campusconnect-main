import { Link } from "wouter";
import { BookOpen, Users, Trophy, Music, Briefcase, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";

interface CategoryCardProps {
  category: string;
  icon?: string;
  count?: number;
  gradient?: string;
}

const categoryConfig = {
  Academic: {
    icon: BookOpen,
    bg: "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900",
  },
  Social: {
    icon: Users,
    bg: "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700",
  },
  Sports: {
    icon: Trophy,
    bg: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900",
  },
  Music: {
    icon: Music,
    bg: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900",
  },
  Workshop: {
    icon: Briefcase,
    bg: "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900",
  },
  All: {
    icon: Sparkles,
    bg: "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-900",
  },
};

export function CategoryCard({ category, count = 0 }: CategoryCardProps) {
  const config = categoryConfig[category as keyof typeof categoryConfig] || categoryConfig.All;
  const Icon = config.icon;

  return (
    <Link href={`/events?category=${category}`}>
      <Card className="relative overflow-hidden cursor-pointer border border-border hover:border-primary/60 transition-colors group" data-testid={`card-category-${category.toLowerCase()}`}>
        <div className="p-6 flex flex-col items-center text-center space-y-3">
          <div className={`p-3.5 rounded-lg border ${config.bg} transition-colors`}>
            <Icon className="h-6 w-6" />
          </div>
          
          <h3 className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
            {category}
          </h3>
          
          {count > 0 && (
            <p className="text-xs text-muted-foreground font-medium">
              {count} {count === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>
      </Card>
    </Link>
  );
}
