"use client";

import { Edit, PlusCircle, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ADMIN_NAV_ITEMS } from "@/components/dashboard/AdminNav";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types";

function AdminCategoriesInner() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ success: boolean; data: Category[] }>(
        "/api/categories?all=true",
        { auth: true }
      );
      setCategories(res.data || []);
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setImage(c.image);
    setIsActive(c.isActive);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/categories/${editing._id}`, {
          method: "PATCH",
          auth: true,
          body: JSON.stringify({ name, description, image, isActive }),
        });
        toast.success("Category updated");
      } else {
        await apiFetch("/api/categories", {
          method: "POST",
          auth: true,
          body: JSON.stringify({ name, description, image, isActive }),
        });
        toast.success("Category created");
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await apiFetch(`/api/categories/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Category deleted");
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
      setDeleteTarget(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      title="Manage Categories"
      subtitle="Create, edit, activate, or remove marketplace product categories."
      roleLabel="Admin"
      navItems={ADMIN_NAV_ITEMS}
    >
      <div className="mb-5 flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0D5C46] px-4 py-2 text-sm font-bold text-white hover:bg-[#094333]"
        >
          <PlusCircle className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {loading ? (
        <DashboardSkeleton rows={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="aspect-[16/9] w-full object-cover bg-[#EFEDE6]"
              />
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#171918]">
                    {cat.name}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      cat.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-neutral-100 text-neutral-600"
                    }`}
                  >
                    {cat.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[#5C615E]">
                  {cat.description}
                </p>
                <p className="mt-2 text-xs font-semibold text-[#0D5C46] tabular-nums">
                  {cat.listingCount ?? 0} active listings
                </p>
                <div className="mt-auto flex gap-2 border-t border-[#F0EDE4] pt-3 mt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#E2DFD5] py-1.5 text-xs font-semibold hover:bg-[#F6F5F0]"
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-red-50 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E2DFD5] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#171918]">
                {editing ? "Edit Category" : "Create Category"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[#767B77]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#4E534F]">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#4E534F]">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#4E534F]">
                  Image URL *
                </label>
                <input
                  type="url"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#171918]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Category Active
              </label>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-[#0D5C46] py-2.5 text-sm font-bold text-white"
              >
                {saving ? "Saving..." : editing ? "Save Changes" : "Create Category"}
              </button>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        description={`Delete "${deleteTarget?.name}"? Categories with attached listings cannot be deleted.`}
        confirmLabel="Delete"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}

export default function AdminCategoriesPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminCategoriesInner />
    </ProtectedRoute>
  );
}
