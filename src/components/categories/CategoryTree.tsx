import React, { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Category } from "../../types";
import { StatusBadge } from "../common/StatusBadge";

interface CategoryTreeProps {
  categories: Category[];
  onAddSubcategory: (parent: Category) => void;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export const CategoryTree: React.FC<CategoryTreeProps> = ({
  categories,
  onAddSubcategory,
  onEdit,
  onDelete,
}) => {
  const parents = categories.filter((c) => !c.parentId);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    parents.forEach((p) => {
      init[p.id] = true;
    });
    return init;
  });

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="space-y-2">
      {parents.map((parent) => {
        const children = categories.filter((c) => c.parentId === parent.id);
        const isOpen = expanded[parent.id] ?? true;

        return (
          <div
            key={parent.id}
            className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.02]"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggle(parent.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  {children.length > 0 ? (
                    isOpen ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300" />
                  )}
                </button>
                {isOpen ? (
                  <FolderOpen className="h-4 w-4 text-brand-500" />
                ) : (
                  <Folder className="h-4 w-4 text-gray-400" />
                )}
                <span className="font-medium text-gray-800 dark:text-white">
                  {parent.name}
                </span>
                <StatusBadge
                  label={parent.type}
                  tone={parent.type === "INCOME" ? "income" : "expense"}
                />
                {children.length > 0 && (
                  <span className="text-xs text-gray-400">
                    ({children.length} sub)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onAddSubcategory(parent)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/15"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Subkategori
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(parent)}
                  className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(parent)}
                  className="rounded-lg p-1.5 text-gray-500 hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {isOpen && children.length > 0 && (
              <div className="border-t border-gray-100 bg-gray-50/40 px-4 py-2 pl-12 dark:border-gray-800 dark:bg-white/[0.01]">
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {children.map((sub) => (
                    <li
                      key={sub.id}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <span className="text-gray-700 dark:text-gray-300">
                        ├── {sub.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(sub)}
                          className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(sub)}
                          className="rounded-lg p-1 text-gray-400 hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
