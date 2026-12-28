import React, { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { CategoryTree } from "../../components/categories/CategoryTree";
import { FormModal } from "../../components/common/FormModal";
import { ConfirmationModal } from "../../components/common/ConfirmationModal";
import Button from "../../components/ui/button/Button";
import Label from "../../components/form/Label";
import {
  useCategoriesQuery,
  useCategoryMutations,
} from "../../hooks/useFinanceQueries";
import { Category, CategoryType } from "../../types";

export default function CategoriesPage() {
  const { data: categories = [] } = useCategoriesQuery();
  const { create, update, remove } = useCategoryMutations();

  const [filterType, setFilterType] = useState<"ALL" | CategoryType>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [parentCat, setParentCat] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const [name, setName] = useState("");
  const [type, setType] = useState<CategoryType>("EXPENSE");

  const incomeCategories = useMemo(
    () => categories.filter((c) => c.type === "INCOME"),
    [categories]
  );
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === "EXPENSE"),
    [categories]
  );

  const openCreateModal = (catType: CategoryType, parent: Category | null = null) => {
    setEditing(null);
    setParentCat(parent);
    setName("");
    setType(parent ? parent.type : catType);
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditing(cat);
    setParentCat(null);
    setName(cat.name);
    setType(cat.type);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editing) {
      update.mutate(
        { id: editing.id, payload: { name: name.trim(), type } },
        { onSuccess: () => setModalOpen(false) }
      );
    } else {
      create.mutate(
        {
          name: name.trim(),
          type,
          parentId: parentCat ? parentCat.id : null,
        },
        { onSuccess: () => setModalOpen(false) }
      );
    }
  };

  return (
    <>
      <PageMeta
        title="Categories | Walleta"
        description="Manajemen Kategori Pemasukan dan Pengeluaran"
      />
      <PageBreadcrumb pageTitle="Category Management" />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex items-center gap-2">
          {(["ALL", "INCOME", "EXPENSE"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                filterType === t
                  ? "bg-brand-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {t === "ALL" ? "Semua Kategori" : t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            startIcon={<Plus className="h-4 w-4" />}
            onClick={() => openCreateModal("INCOME")}
          >
            Kategori Income
          </Button>
          <Button
            size="sm"
            startIcon={<Plus className="h-4 w-4" />}
            onClick={() => openCreateModal("EXPENSE")}
          >
            Kategori Expense
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {(filterType === "ALL" || filterType === "INCOME") && (
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-success-600 dark:text-success-400">
                  INCOME CATEGORIES
                </h3>
                <p className="text-xs text-gray-500">
                  Sumber pemasukan (Gaji, Bisnis, Freelance, Bonus, Investasi)
                </p>
              </div>
            </div>
            <CategoryTree
              categories={incomeCategories}
              onAddSubcategory={(p) => openCreateModal("INCOME", p)}
              onEdit={openEditModal}
              onDelete={(c) => setDeleting(c)}
            />
          </div>
        )}

        {(filterType === "ALL" || filterType === "EXPENSE") && (
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-error-600 dark:text-error-400">
                  EXPENSE CATEGORIES
                </h3>
                <p className="text-xs text-gray-500">
                  Pos pengeluaran terstruktur beserta subkategori
                </p>
              </div>
            </div>
            <CategoryTree
              categories={expenseCategories}
              onAddSubcategory={(p) => openCreateModal("EXPENSE", p)}
              onEdit={openEditModal}
              onDelete={(c) => setDeleting(c)}
            />
          </div>
        )}
      </div>

      <FormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? "Edit Kategori"
            : parentCat
            ? `Tambah Subkategori untuk "${parentCat.name}"`
            : "Tambah Kategori Baru"
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          {!parentCat && !editing && (
            <div>
              <Label>Jenis Kategori</Label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CategoryType)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              >
                <option value="INCOME">INCOME</option>
                <option value="EXPENSE">EXPENSE</option>
              </select>
            </div>
          )}
          <div>
            <Label>Nama Kategori</Label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Food / Breakfast / Salary"
              className="h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" size="sm">
              Simpan
            </Button>
          </div>
        </form>
      </FormModal>

      <ConfirmationModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        title="Hapus Kategori?"
        description={`Menghapus "${deleting?.name}" juga akan menghapus subkategorinya.`}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) });
        }}
      />
    </>
  );
}
