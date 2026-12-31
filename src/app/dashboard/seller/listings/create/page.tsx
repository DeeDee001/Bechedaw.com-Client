"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { SellerGate } from "@/components/dashboard/SellerGate";
import { SELLER_NAV_ITEMS } from "@/components/dashboard/SellerNav";
import { apiFetch } from "@/lib/api";
import type { Category } from "@/types";

function CreateListingInner() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("like-new");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("Dhaka");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => {
        const list = res.data || [];
        setCategories(list);
        if (list[0]) setCategoryId(list[0]._id);
      })
      .catch(() => {});
  }, []);

  const addImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed.startsWith("http")) {
      toast.error("Please enter a valid http/https image URL.");
      return;
    }
    if (images.length >= 6) {
      toast.error("Maximum 6 images allowed.");
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("Image file must be under 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImages((prev) => [...prev.slice(0, 5), reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Please add at least one product image.");
      return;
    }
    if (Number(price) <= 0) {
      toast.error("Price must be greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/listings", {
        method: "POST",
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
      toast.success("Listing submitted and awaiting admin approval!");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create listing"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      title="Create New Listing"
      subtitle="New listings go to admin moderation before becoming visible on the marketplace."
      roleLabel="Verified Seller"
      navItems={SELLER_NAV_ITEMS}
    >
      <form
        onSubmit={handleSubmit}
        className="max-w-3xl space-y-5 rounded-2xl border border-[#E2DFD5] bg-white p-6 sm:p-8"
      >
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
            Product Title *
          </label>
          <input
            type="text"
            required
            minLength={4}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Apple iPhone 13 128GB Midnight - Like New"
            className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Category *
            </label>
            <select
              required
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
              placeholder="25000"
              className="h-10 w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm tabular-nums focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
              Location (City) *
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Dhaka"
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
            minLength={20}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe specs, usage duration, accessories included, and any cosmetic marks..."
            className="w-full rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] p-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Images */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#4E534F] uppercase">
            Product Images (1–6 images) *
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Paste image URL (https://...)"
              className="h-10 flex-1 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3 text-sm focus:border-[#0D5C46] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={addImageUrl}
              className="rounded-lg border border-[#0D5C46] px-4 text-xs font-bold text-[#0D5C46] hover:bg-[#E7F2EE]"
            >
              Add URL
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2DFD5] bg-[#F6F5F0] px-3.5 text-xs font-semibold text-[#171918] hover:bg-[#EFEDE6]">
              <ImagePlus className="h-4 w-4 text-[#D95D24]" />
              Upload File
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {images.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-square overflow-hidden rounded-lg border border-[#E2DFD5]"
                >
                  <img
                    src={img}
                    alt={`Preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1 right-1 rounded bg-black/70 p-1 text-white opacity-0 transition group-hover:opacity-100"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-[#D95D24] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#BC4D1B] disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? "Submitting Listing..." : "Submit Listing for Approval"}
        </button>
      </form>
    </DashboardShell>
  );
}

export default function CreateListingPage() {
  return (
    <SellerGate>
      <CreateListingInner />
    </SellerGate>
  );
}
