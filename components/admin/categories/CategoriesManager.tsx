"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { CategoriesTable } from "@/components/admin/categories/CategoriesTable";
import { CategoryFormModal } from "@/components/admin/categories/CategoryFormModal";
import {
  createCategory,
  updateCategory,
} from "@/lib/actions/categories";
import type { AdminCategoryRow } from "@/lib/supabase/admin-categories";
import { AdminHero, adminPrimaryButton } from "@/components/admin/ui/AdminUi";

interface CategoriesManagerProps {
  categories: AdminCategoryRow[];
}

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<AdminCategoryRow | null>(null);

  const handleSuccess = useCallback(() => {
    setCreateOpen(false);
    setEditingCategory(null);
    router.refresh();
  }, [router]);

  const boundUpdateAction = editingCategory
    ? updateCategory.bind(null, editingCategory.id)
    : createCategory;

  return (
    <>
      <AdminHero
        eyebrow="Content"
        title="Categories"
        accent="map."
        description="Topics that organise articles across the site."
        actions={
          <button type="button" onClick={() => setCreateOpen(true)} className={adminPrimaryButton}>
            + New category
          </button>
        }
      />

      <CategoriesTable
        categories={categories}
        onEdit={(category) => setEditingCategory(category)}
      />

      <CategoryFormModal
        open={createOpen}
        action={createCategory}
        onClose={() => setCreateOpen(false)}
        onSuccess={handleSuccess}
      />

      <CategoryFormModal
        open={Boolean(editingCategory)}
        category={editingCategory}
        action={boundUpdateAction}
        onClose={() => setEditingCategory(null)}
        onSuccess={handleSuccess}
      />
    </>
  );
}
