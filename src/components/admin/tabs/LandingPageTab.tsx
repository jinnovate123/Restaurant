"use client";

import React, { useState, useEffect } from "react";
import { Check, Upload, Image as ImageIcon } from "lucide-react";
import { useAdmin } from "../AdminContext";
import { LandingContent } from "../../../lib/supabase";

export default function LandingPageTab() {
  const { landingContent, handleUpdateLandingContent, compressAndResizeImage } = useAdmin();

  // CMS state values
  const [heroSubheadingLeft, setHeroSubheadingLeft] = useState("");
  const [heroSubheadingRight, setHeroSubheadingRight] = useState("");
  const [heroHeadingLine1, setHeroHeadingLine1] = useState("");
  const [heroHeadingLine2, setHeroHeadingLine2] = useState("");
  const [heroHeadingScript, setHeroHeadingScript] = useState("");
  const [heroDescription, setHeroDescription] = useState("");
  const [heroImage, setHeroImage] = useState("");

  const [aboutLabel, setAboutLabel] = useState("");
  const [aboutHeadingLine1, setAboutHeadingLine1] = useState("");
  const [aboutHeadingLine2, setAboutHeadingLine2] = useState("");
  const [aboutDescription1, setAboutDescription1] = useState("");
  const [aboutDescription2, setAboutDescription2] = useState("");
  const [aboutSignature, setAboutSignature] = useState("");
  const [aboutImage, setAboutImage] = useState("");

  const [offerLabel, setOfferLabel] = useState("");
  const [offerHeadingLine1, setOfferHeadingLine1] = useState("");
  const [offerHeadingLine2, setOfferHeadingLine2] = useState("");
  const [offerDescription, setOfferDescription] = useState("");
  const [offerImageMain, setOfferImageMain] = useState("");
  const [offerImageSecondary, setOfferImageSecondary] = useState("");
  const [offerImageTertiary, setOfferImageTertiary] = useState("");

  const [chefLabel, setChefLabel] = useState("");
  const [chefHeadingLine1, setChefHeadingLine1] = useState("");
  const [chefHeadingLine2, setChefHeadingLine2] = useState("");
  const [chefName, setChefName] = useState("");
  const [chefDescription, setChefDescription] = useState("");
  const [chefImage, setChefImage] = useState("");

  const [selectedSubSection, setSelectedSubSection] = useState<"hero" | "about" | "offer" | "chef">("hero");
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Sync state with context value when context loaded
  useEffect(() => {
    if (landingContent) {
      setHeroSubheadingLeft(landingContent.heroSubheadingLeft || "");
      setHeroSubheadingRight(landingContent.heroSubheadingRight || "");
      setHeroHeadingLine1(landingContent.heroHeadingLine1 || "");
      setHeroHeadingLine2(landingContent.heroHeadingLine2 || "");
      setHeroHeadingScript(landingContent.heroHeadingScript || "");
      setHeroDescription(landingContent.heroDescription || "");
      setHeroImage(landingContent.heroImage || "");

      setAboutLabel(landingContent.aboutLabel || "");
      setAboutHeadingLine1(landingContent.aboutHeadingLine1 || "");
      setAboutHeadingLine2(landingContent.aboutHeadingLine2 || "");
      setAboutDescription1(landingContent.aboutDescription1 || "");
      setAboutDescription2(landingContent.aboutDescription2 || "");
      setAboutSignature(landingContent.aboutSignature || "");
      setAboutImage(landingContent.aboutImage || "");

      setOfferLabel(landingContent.offerLabel || "");
      setOfferHeadingLine1(landingContent.offerHeadingLine1 || "");
      setOfferHeadingLine2(landingContent.offerHeadingLine2 || "");
      setOfferDescription(landingContent.offerDescription || "");
      setOfferImageMain(landingContent.offerImageMain || "");
      setOfferImageSecondary(landingContent.offerImageSecondary || "");
      setOfferImageTertiary(landingContent.offerImageTertiary || "");

      setChefLabel(landingContent.chefLabel || "");
      setChefHeadingLine1(landingContent.chefHeadingLine1 || "");
      setChefHeadingLine2(landingContent.chefHeadingLine2 || "");
      setChefName(landingContent.chefName || "");
      setChefDescription(landingContent.chefDescription || "");
      setChefImage(landingContent.chefImage || "");
    }
  }, [landingContent]);

  if (!landingContent) {
    return (
      <div className="bg-[#F2EDE4] rounded-3xl border border-brand-gold/15 p-12 text-center text-xs font-bold text-brand-dark/50">
        Loading CMS configurations...
      </div>
    );
  }

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(fieldName);
    try {
      const base64 = await compressAndResizeImage(file, 800, 800, 0.7);
      if (fieldName === "heroImage") setHeroImage(base64);
      else if (fieldName === "aboutImage") setAboutImage(base64);
      else if (fieldName === "offerImageMain") setOfferImageMain(base64);
      else if (fieldName === "offerImageSecondary") setOfferImageSecondary(base64);
      else if (fieldName === "offerImageTertiary") setOfferImageTertiary(base64);
      else if (fieldName === "chefImage") setChefImage(base64);
    } catch (err) {
      console.error("Failed to upload image:", err);
      alert("Error compressing uploaded image file.");
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updatedData: Partial<LandingContent> = {};

      if (selectedSubSection === "hero") {
        Object.assign(updatedData, {
          heroSubheadingLeft,
          heroSubheadingRight,
          heroHeadingLine1,
          heroHeadingLine2,
          heroHeadingScript,
          heroDescription,
          heroImage,
        });
      } else if (selectedSubSection === "about") {
        Object.assign(updatedData, {
          aboutLabel,
          aboutHeadingLine1,
          aboutHeadingLine2,
          aboutDescription1,
          aboutDescription2,
          aboutSignature,
          aboutImage,
        });
      } else if (selectedSubSection === "offer") {
        Object.assign(updatedData, {
          offerLabel,
          offerHeadingLine1,
          offerHeadingLine2,
          offerDescription,
          offerImageMain,
          offerImageSecondary,
          offerImageTertiary,
        });
      } else if (selectedSubSection === "chef") {
        Object.assign(updatedData, {
          chefLabel,
          chefHeadingLine1,
          chefHeadingLine2,
          chefName,
          chefDescription,
          chefImage,
        });
      }

      await handleUpdateLandingContent(updatedData);
      alert("Website content successfully updated live!");
    } catch (err) {
      console.error("Failed to save changes:", err);
      alert("Error saving configurations.");
    } finally {
      setSaving(false);
    }
  };

  const ImageUploadBox = ({ value, label, fieldName }: { value: string; label: string; fieldName: string }) => {
    const isUploading = uploadingField === fieldName;
    return (
      <div className="flex flex-col gap-2">
        <label className="text-xs font-bold text-brand-dark/75 uppercase">{label}</label>
        <div className="relative border border-brand-gold/15 rounded-2xl bg-white p-4.5 flex flex-col sm:flex-row items-center gap-4 min-h-[120px]">
          {value ? (
            <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-brand-gold/25 shadow-inner bg-brand-bg/10 flex items-center justify-center">
              <img src={value} alt="Preview" className="object-cover w-full h-full" />
            </div>
          ) : (
            <div className="w-24 h-24 rounded-xl bg-brand-bg/40 flex items-center justify-center text-brand-dark/30 border shrink-0">
              <ImageIcon className="w-6 h-6" />
            </div>
          )}

          <div className="flex flex-col gap-1.5 items-start">
            <span className="text-[10px] text-brand-text/60">
              Directly upload new image assets. Compression runs in browser.
            </span>
            <label className="inline-flex items-center gap-1.5 bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-3.5 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer border border-brand-dark hover:border-brand-gold transition-colors">
              <Upload className="w-3.5 h-3.5" />
              {isUploading ? "Uploading..." : "Select File"}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageFileChange(e, fieldName)}
                className="hidden"
                disabled={isUploading}
              />
            </label>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 text-left">
      <div className="bg-[#F2EDE4] p-6 rounded-3xl border border-brand-gold/15 shadow-sm">
        <h3 className="font-serif text-xl font-medium text-brand-dark">Website Content CMS</h3>
        <p className="text-xs text-brand-text/80 font-semibold uppercase mt-1">
          Customize headlines, edit storytelling narratives, and modify banners or illustrations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navigation Selector */}
        <div className="lg:col-span-3 flex flex-row lg:flex-col gap-2.5 overflow-x-auto pb-2 lg:pb-0">
          {[
            { id: "hero", label: "1. Hero Section" },
            { id: "about", label: "2. About Heritage" },
            { id: "offer", label: "3. Offers Banner" },
            { id: "chef", label: "4. Chef Profile" },
          ].map((sec) => (
            <button
              key={sec.id}
              onClick={() => setSelectedSubSection(sec.id as any)}
              className={`px-5 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider text-left transition-all shrink-0 cursor-pointer ${
                selectedSubSection === sec.id
                  ? "bg-brand-dark text-brand-bg shadow"
                  : "bg-[#F2EDE4] text-brand-dark/70 hover:bg-brand-gold/10"
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>

        {/* Editing Panels */}
        <div className="lg:col-span-9 bg-white rounded-3xl border border-brand-gold/25 p-6 md:p-8 shadow-md space-y-6">
          {selectedSubSection === "hero" && (
            <div className="space-y-4">
              <h4 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-gold/15 pb-2 mb-4">
                Hero Landing Settings
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Subheading Prefix</label>
                  <input
                    type="text"
                    value={heroSubheadingLeft}
                    onChange={(e) => setHeroSubheadingLeft(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Subheading Suffix</label>
                  <input
                    type="text"
                    value={heroSubheadingRight}
                    onChange={(e) => setHeroSubheadingRight(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Heading Line 1</label>
                  <input
                    type="text"
                    value={heroHeadingLine1}
                    onChange={(e) => setHeroHeadingLine1(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Heading Line 2</label>
                  <input
                    type="text"
                    value={heroHeadingLine2}
                    onChange={(e) => setHeroHeadingLine2(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Hero script font (gold accent)</label>
                  <input
                    type="text"
                    value={heroHeadingScript}
                    onChange={(e) => setHeroHeadingScript(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-bold text-brand-gold focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Hero Description</label>
                  <textarea
                    value={heroDescription}
                    onChange={(e) => setHeroDescription(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none resize-none"
                  />
                </div>
              </div>

              <ImageUploadBox value={heroImage} label="Hero Primary Food Plate Photo" fieldName="heroImage" />
            </div>
          )}

          {selectedSubSection === "about" && (
            <div className="space-y-4">
              <h4 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-gold/15 pb-2 mb-4">
                About Heritage Settings
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Section Label</label>
                  <input
                    type="text"
                    value={aboutLabel}
                    onChange={(e) => setAboutLabel(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Team Signature / Logo text</label>
                  <input
                    type="text"
                    value={aboutSignature}
                    onChange={(e) => setAboutSignature(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-bold text-brand-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Heading Line 1</label>
                  <input
                    type="text"
                    value={aboutHeadingLine1}
                    onChange={(e) => setAboutHeadingLine1(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Heading Line 2</label>
                  <input
                    type="text"
                    value={aboutHeadingLine2}
                    onChange={(e) => setAboutHeadingLine2(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Description Paragraph 1</label>
                  <textarea
                    value={aboutDescription1}
                    onChange={(e) => setAboutDescription1(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none resize-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Description Paragraph 2 (Smaller text)</label>
                  <textarea
                    value={aboutDescription2}
                    onChange={(e) => setAboutDescription2(e.target.value)}
                    rows={2.5}
                    className="w-full px-4 py-3 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none resize-none"
                  />
                </div>
              </div>

              <ImageUploadBox value={aboutImage} label="Bistro Interior Photo" fieldName="aboutImage" />
            </div>
          )}

          {selectedSubSection === "offer" && (
            <div className="space-y-4">
              <h4 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-gold/15 pb-2 mb-4">
                Offers Banner Settings
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Offer Tag Label</label>
                  <input
                    type="text"
                    value={offerLabel}
                    onChange={(e) => setOfferLabel(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Heading Line 1 (Dish name)</label>
                  <input
                    type="text"
                    value={offerHeadingLine1}
                    onChange={(e) => setOfferHeadingLine1(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Heading Line 2 (Discount Details)</label>
                  <input
                    type="text"
                    value={offerHeadingLine2}
                    onChange={(e) => setOfferHeadingLine2(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-bold text-brand-gold focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Promo Description</label>
                  <textarea
                    value={offerDescription}
                    onChange={(e) => setOfferDescription(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-brand-gold/15 pt-4">
                <ImageUploadBox value={offerImageMain} label="Collage Image 1 (Center)" fieldName="offerImageMain" />
                <ImageUploadBox value={offerImageSecondary} label="Collage Image 2 (Top-Right)" fieldName="offerImageSecondary" />
                <ImageUploadBox value={offerImageTertiary} label="Collage Image 3 (Bottom-Left)" fieldName="offerImageTertiary" />
              </div>
            </div>
          )}

          {selectedSubSection === "chef" && (
            <div className="space-y-4">
              <h4 className="font-serif text-lg font-bold text-brand-dark border-b border-brand-gold/15 pb-2 mb-4">
                Chef Profile Settings
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Section Label</label>
                  <input
                    type="text"
                    value={chefLabel}
                    onChange={(e) => setChefLabel(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Chef Name (Script Gold)</label>
                  <input
                    type="text"
                    value={chefName}
                    onChange={(e) => setChefName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-bold text-brand-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Headline Line 1</label>
                  <input
                    type="text"
                    value={chefHeadingLine1}
                    onChange={(e) => setChefHeadingLine1(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Headline Line 2</label>
                  <input
                    type="text"
                    value={chefHeadingLine2}
                    onChange={(e) => setChefHeadingLine2(e.target.value)}
                    className="w-full px-4 py-2.5 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-brand-dark/75 uppercase block mb-1">Executive Chef Narrative Biography</label>
                  <textarea
                    value={chefDescription}
                    onChange={(e) => setChefDescription(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-3 bg-brand-bg/10 border border-brand-gold/10 rounded-xl text-xs font-semibold text-brand-dark focus:outline-none resize-none"
                  />
                </div>
              </div>

              <ImageUploadBox value={chefImage} label="Executive Chef Portrait Photo" fieldName="chefImage" />
            </div>
          )}

          {/* Form Actions */}
          <div className="flex justify-end pt-4 border-t border-brand-gold/15">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-brand-dark hover:bg-brand-gold hover:text-brand-dark text-brand-bg px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow cursor-pointer border border-brand-dark hover:border-brand-gold"
            >
              <Check className="w-4 h-4" />
              {saving ? "Saving CMS Details..." : "Publish Content Updates Live"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
