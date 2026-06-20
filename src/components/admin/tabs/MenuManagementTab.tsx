"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, Check, X, Upload } from "lucide-react";
import { useAdmin } from "../AdminContext";
import { MenuItem } from "../../../lib/supabase";

export default function MenuManagementTab() {
  const {
    menuItems,
    handleCreateMenuItem,
    handleUpdateMenuItem,
    handleDeleteMenuItem,
    compressAndResizeImage,
  } = useAdmin();

  // Local state for add/edit forms
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(0);
  const [image, setImage] = useState("");
  const [isVeg, setIsVeg] = useState(true);
  const [tag, setTag] = useState("");

  const [uploading, setUploading] = useState(false);

  const startEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description);
    setPrice(item.price);
    setImage(item.image);
    setIsVeg(item.isVeg ?? true);
    setTag(item.tag ?? "");
    setIsAdding(false);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice(0);
    setImage("");
    setIsVeg(true);
    setTag("");
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const base64 = await compressAndResizeImage(file, 800, 800, 0.7);
      setImage(base64);
    } catch (err) {
      console.error("Failed to upload image:", err);
      alert("Error processing image file.");
    } finally {
      setUploading(false);
    }
  };

  const saveEdit = async (id: string) => {
    if (!title || price <= 0) {
      alert("Please enter a valid title and price.");
      return;
    }
    await handleUpdateMenuItem(id, {
      title,
      description,
      price: Number(price),
      image: image || "/images/paneer-tikka.jpg", // fallback
      isVeg,
      tag: tag || undefined,
    });
    setEditingId(null);
    resetForm();
  };

  const createItem = async () => {
    if (!title || price <= 0) {
      alert("Please enter a valid title and price.");
      return;
    }
    await handleCreateMenuItem({
      title,
      description,
      price: Number(price),
      image: image || "/images/paneer-tikka.jpg", // default
      isVeg,
      tag: tag || undefined,
    });
    setIsAdding(false);
    resetForm();
  };

  const deleteItem = async (id: string, name: string) => {
    const confirmDelete = window.confirm(
      `🚨 DELETE DISH WARNING:\n\nAre you sure you want to delete "${name}" from the menu?\n\nThis will remove it permanently and customers will not be able to order it.`
    );
    if (confirmDelete) {
      await handleDeleteMenuItem(id);
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#F2EDE4] p-6 rounded-3xl border border-brand-gold/15 shadow-sm">
        <div>
          <h3 className="font-serif text-xl font-medium text-brand-dark flex items-center gap-2">
            Signature Menu CMS
          </h3>
          <p className="text-xs text-brand-text/80 font-semibold uppercase mt-1">
            Update prices, edit ingredients description, toggle dietary preferences, and upload photos.
          </p>
        </div>
        {!isAdding && !editingId && (
          <button
            onClick={() => {
              resetForm();
              setIsAdding(true);
            }}
            className="inline-flex items-center gap-2 bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow cursor-pointer border border-brand-dark hover:border-brand-gold"
          >
            <Plus className="w-4 h-4" /> Add New Dish
          </button>
        )}
      </div>

      {/* FORM: Add or Edit Menu Item */}
      {(isAdding || editingId) && (
        <div className="bg-white rounded-3xl border border-brand-gold/25 p-6 md:p-8 shadow-md space-y-6">
          <div className="border-b border-brand-gold/20 pb-3">
            <h4 className="font-serif text-lg font-bold text-brand-dark">
              {isAdding ? "Add New Menu Item" : `Modify Menu Item: ${title}`}
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Image Upload box */}
            <div className="md:col-span-4 flex flex-col items-center justify-center p-6 border-2 border-dashed border-brand-gold/20 rounded-2xl bg-brand-bg/20 text-center relative min-h-[220px]">
              {image ? (
                <div className="w-full h-full flex flex-col items-center justify-between gap-3">
                  <div className="relative w-36 h-36 rounded-2xl overflow-hidden border border-brand-gold/30 shadow">
                    <img src={image} alt="Preview" className="object-cover w-full h-full" />
                  </div>
                  <button
                    onClick={() => setImage("")}
                    className="text-red-700 hover:text-red-900 font-bold uppercase text-xs cursor-pointer"
                  >
                    Clear Image
                  </button>
                </div>
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center gap-2.5 cursor-pointer">
                  <Upload className="w-8 h-8 text-brand-gold/60" />
                  <span className="text-xs font-bold text-brand-dark/80 uppercase">
                    {uploading ? "Compressing File..." : "Direct Image Upload"}
                  </span>
                  <span className="text-[10px] text-brand-text/60">
                    JPG/PNG files are auto-compressed.
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              )}
            </div>

            {/* Input details */}
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Dish Name</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="E.g. Shahi Dal Makhani"
                  className="w-full px-4 py-2.5 bg-white border border-brand-gold/15 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                  required
                />
              </div>

              <div className="col-span-2">
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Ingredients / Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain flavor, spice levels, and accompaniments..."
                  rows={3}
                  className="w-full px-4 py-3 bg-white border border-brand-gold/15 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm resize-none"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Price (₹ INR)</label>
                <input
                  type="number"
                  value={price || ""}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  placeholder="450"
                  className="w-full px-4 py-2.5 bg-white border border-brand-gold/15 rounded-xl text-xs font-bold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Special Badge / Tag</label>
                <input
                  type="text"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  placeholder="E.g. Chef Special, Best Seller"
                  className="w-full px-4 py-2.5 bg-white border border-brand-gold/15 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none focus:border-brand-gold/40 shadow-sm"
                />
              </div>

              <div className="col-span-2 flex items-center gap-2.5 py-1">
                <label className="flex items-center gap-2 text-xs font-bold text-brand-dark cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isVeg}
                    onChange={(e) => setIsVeg(e.target.checked)}
                    className="w-4 h-4 rounded border-brand-gold/30 accent-brand-gold"
                  />
                  🟢 Mark as Veg (Dietary tag green dot indicator)
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-brand-gold/15">
            <button
              onClick={cancelEdit}
              className="inline-flex items-center gap-1.5 bg-transparent hover:bg-brand-dark/5 border border-brand-dark/15 px-4.5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
            <button
              onClick={() => (isAdding ? createItem() : saveEdit(editingId!))}
              className="inline-flex items-center gap-1.5 bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow cursor-pointer border border-brand-dark hover:border-brand-gold"
            >
              <Check className="w-3.5 h-3.5" /> {isAdding ? "Insert Menu Item" : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      {/* Grid Menu Listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {menuItems.map((item) => (
          <div
            key={item.id}
            className="bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 shadow-sm p-4 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              {/* Dish Photo Box */}
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-brand-gold/10 bg-white mb-4">
                <img src={item.image} alt={item.title} className="object-cover w-full h-full animate-fade-in" />
                {item.tag && (
                  <span className="absolute top-2.5 left-2.5 bg-brand-dark border border-brand-gold text-brand-bg text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full">
                    {item.tag}
                  </span>
                )}
                <span
                  className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    item.isVeg
                      ? "bg-emerald-500/10 text-emerald-800 border border-emerald-500/15"
                      : "bg-red-500/10 text-red-800 border border-red-500/15"
                  }`}
                >
                  {item.isVeg ? "Veg" : "Non-Veg"}
                </span>
              </div>

              {/* Title & Details */}
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="font-serif text-base font-bold text-brand-dark leading-snug">{item.title}</h4>
                  <strong className="text-sm text-brand-gold font-bold shrink-0">₹{item.price}</strong>
                </div>
                <p className="text-xs text-brand-text/80 leading-relaxed font-medium line-clamp-3">
                  {item.description}
                </p>
              </div>
            </div>

            {/* Actions Panel */}
            <div className="flex items-center justify-between gap-2 border-t border-brand-gold/15 pt-3.5 mt-4">
              <span className="text-[10px] text-brand-dark/50 font-bold uppercase tracking-wider">
                ID: #{item.id}
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => startEdit(item)}
                  className="bg-transparent hover:bg-brand-dark/10 text-brand-dark p-2 rounded-full border border-brand-dark/25 cursor-pointer transition-colors"
                  title="Edit details"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteItem(item.id, item.title)}
                  className="bg-red-500/10 hover:bg-red-500 hover:text-white text-red-600 p-2 rounded-full border border-red-500/15 cursor-pointer transition-colors"
                  title="Remove from menu"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
