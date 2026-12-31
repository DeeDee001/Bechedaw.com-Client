"use client";

import { Loader2, Save, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SellerGate } from "@/components/dashboard/SellerGate";
import { SELLER_NAV_ITEMS } from "@/components/dashboard/SellerNav";
import { DashboardSkeleton } from "@/components/ui/Skeletons";
import { apiFetch } from "@/lib/api";
import type { Category, ListingDetail } from "@/types";

function EditListingInner() {
  const params = useParams();
  const id = String(params?.id || "");
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("used");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<{ success: boolean; data: Category[] }>("/api/categories"),
      apiFetch<{ success: boolean; data: ListingDetail }>(
        `/api/listings/${id}`,
        { auth: true }
      ),
    ])
      .then(([catRes, listRes]) => {
        setCategories(catRes.data || []);
        const l = listRes.data;
        setTitle(l.title);
        setDescription(l.description);
        setCategoryId(l.categoryId);
        setCondition(l.condition);
        setPrice(String(l.price));
        setLocation(l.location);
        setImages(l.images || []);
        setStatus(l.status);
      })
      .catch(() => toast.error("Failed to load listing"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch(`/api/listings/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          categoryId,
          condition,
          price: Number(price),
          location: location.trim(),
          images,
        }),
      });
      toast.success("Listing updated!");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell
      title="Edit Listing"
      subtitle="Update listing details or pricing."
      roleLabel="Verified Seller"
      navItems={SELLER_NAV_ITEMS}
    >
      {loading ? (
        <DashboardSkeleton rows={3} />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl space-y-5 rounded-2xl border border-[#E2DFD5] bg-white p-6 sm:p-8"
        >
          {status === "sold" && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-900">
              Note: This listing has existing confirmed orders. Price changes
              are locked to preserve order integrity.
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Product Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Condition *
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              >
                <option value="new">Brand New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Price (BDT ৳) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm tabular-nums focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
                Location *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Description *
            </label>
            <textarea
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] p-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Images
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Add image URL (https://...)"
                className="h-10 flex-1 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (imageUrlInput.trim().startsWith("http")) {
                    setImages((prev) => [...prev, imageUrlInput.trim()]);
                    setImageUrlInput("");
                  }
                }}
                className="rounded-lg border border-[#0D5C46] px-4 text-xs font-bold text-[#0D5C46]"
              >
                Add
              </button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-square overflow-hidden rounded-lg border border-[#E2DFD5]"
                >
                  <img
                    src={img}
                    alt={`Image ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1 right-1 rounded bg-black/70 p-1 text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0D5C46] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#094333] disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </button>
        </form>
      )}
    </DashboardShell>
  );
}

export default function EditListingPage() {
  return (
    <SellerGate>
      <EditListingInner />
    </SellerGate>
  );
}
