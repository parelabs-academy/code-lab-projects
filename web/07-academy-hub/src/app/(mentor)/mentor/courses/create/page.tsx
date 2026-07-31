"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { slugify } from "@/lib/utils";
import toast from "react-hot-toast";

export default function CreateCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    shortDesc: "",
    description: "",
    price: "",
    originalPrice: "",
    level: "BEGINNER",
    totalDuration: "",
    tags: "",
    thumbnail: "",
  });

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "title") {
        updated.slug = slugify(value);
      }
      return updated;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/mentor/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          shortDesc: form.shortDesc,
          description: form.description,
          price: parseInt(form.price, 10),
          originalPrice: form.originalPrice ? parseInt(form.originalPrice, 10) : undefined,
          level: form.level,
          totalDuration: parseInt(form.totalDuration || "0", 10),
          tags: form.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          thumbnail: form.thumbnail || undefined,
        }),
      });

      const data = await res.json() as { id?: string; error?: string };

      if (!res.ok) {
        toast.error(data.error ?? "Gagal membuat kursus");
        return;
      }

      toast.success("Kursus berhasil dibuat sebagai draft!");
      router.push(ROUTES.MENTOR.EDIT_COURSE(data.id!));
    } catch {
      toast.error("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Buat Kursus Baru</h1>
        <p className="mt-1 text-slate-500">
          Kursus akan disimpan sebagai draft. Publish setelah selesai.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Judul Kursus *
          </label>
          <input
            type="text"
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            placeholder="Contoh: Belajar React dari Nol"
          />
          {form.slug && (
            <p className="mt-1 text-xs text-slate-400">
              Slug: <code className="text-purple-600">{form.slug}</code>
            </p>
          )}
        </div>

        {/* Short description */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Deskripsi Singkat *
          </label>
          <input
            type="text"
            name="shortDesc"
            required
            maxLength={200}
            value={form.shortDesc}
            onChange={handleChange}
            className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            placeholder="Satu kalimat yang menggambarkan kursus"
          />
        </div>

        {/* Full description */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Deskripsi Lengkap *
          </label>
          <textarea
            name="description"
            required
            rows={5}
            value={form.description}
            onChange={handleChange}
            className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            placeholder="Jelaskan isi kursus, untuk siapa, dan apa yang akan dipelajari..."
          />
        </div>

        {/* Price row */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Harga (IDR) *
            </label>
            <input
              type="number"
              name="price"
              required
              min={0}
              value={form.price}
              onChange={handleChange}
              className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
              placeholder="500000"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Harga Asli (IDR)
            </label>
            <input
              type="number"
              name="originalPrice"
              min={0}
              value={form.originalPrice}
              onChange={handleChange}
              className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
              placeholder="750000 (opsional)"
            />
          </div>
        </div>

        {/* Level + Duration */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Level *
            </label>
            <select
              name="level"
              value={form.level}
              onChange={handleChange}
              className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            >
              <option value="BEGINNER">Pemula</option>
              <option value="INTERMEDIATE">Menengah</option>
              <option value="ADVANCED">Mahir</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Durasi Total (menit)
            </label>
            <input
              type="number"
              name="totalDuration"
              min={0}
              value={form.totalDuration}
              onChange={handleChange}
              className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
              placeholder="120"
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Tags
          </label>
          <input
            type="text"
            name="tags"
            value={form.tags}
            onChange={handleChange}
            className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            placeholder="React, JavaScript, Frontend (pisahkan dengan koma)"
          />
        </div>

        {/* Thumbnail */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            URL Thumbnail
          </label>
          <input
            type="url"
            name="thumbnail"
            value={form.thumbnail}
            onChange={handleChange}
            className="block w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
            placeholder="https://example.com/thumbnail.jpg"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-70"
          >
            {loading ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Menyimpan...
              </>
            ) : (
              "Simpan Draft"
            )}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}
