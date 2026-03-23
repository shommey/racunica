"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import * as LucideIcons from "lucide-react";
import { cn } from "@/lib/utils";
import { NotificationSettings } from "@/components/notification-settings";

interface SettingsCategory {
  id: string;
  title: string;
  icon: keyof typeof LucideIcons;
  component: React.ComponentType;
}

const settingsCategories: SettingsCategory[] = [
  {
    id: "notifications",
    title: "Obaveštenja",
    icon: "Bell",
    component: NotificationSettings,
  },
];

export default function SettingsPage() {
  const [activeCategory, setActiveCategory] = useState<string>(
    settingsCategories[0]!.id,
  );

  const selectedCategory = settingsCategories.find(
    (cat) => cat.id === activeCategory,
  );
  const Component = selectedCategory?.component ?? NotificationSettings;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Podešavanja</h1>
        <p className="text-muted-foreground">
          Upravljaj podešavanjima aplikacije i preferencijama
        </p>
      </div>

      <Separator />

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="hidden lg:block lg:w-64 lg:flex-shrink-0">
          <nav className="space-y-1">
            {settingsCategories.map((category) => {
              const CategoryIcon = LucideIcons[
                category.icon
              ] as React.ComponentType<{ className?: string }>;
              const isActive = activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={cn(
                    "flex w-full items-center space-x-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    "hover:bg-muted/50 focus:ring-ring focus:ring-2 focus:outline-none",
                    isActive
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <CategoryIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="truncate">{category.title}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="lg:hidden">
          <Select value={activeCategory} onValueChange={setActiveCategory}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {settingsCategories.map((category) => {
                const CategoryIcon = LucideIcons[
                  category.icon
                ] as React.ComponentType<{ className?: string }>;
                return (
                  <SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center space-x-2">
                      <CategoryIcon className="h-4 w-4" />
                      <span>{category.title}</span>
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        <main className="min-w-0 flex-1">
          <div className="space-y-6">
            <div>
              <Component />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
