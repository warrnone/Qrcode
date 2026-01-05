"use client";

import { useEffect, useState , useRef } from "react";
import Header from "../components/header";
import { confirmAlert, successAlert, errorAlert } from "../components/SwalAlert";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ICON_BUCKET = "points"; // 👈 ชื่อ bucket ของคุณ

const getIconUrl = (path) => {
  if (!path) return null;
  return `${SUPABASE_URL}/storage/v1/object/public/${ICON_BUCKET}/${path}`;
};

export default function ManagePage() {
  const [categories, setCategories] = useState([]);
  const [points, setPoints] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [openCategory, setOpenCategory] = useState(null);

  // ⭐ Edit Point From
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({
    id: "",
    name: "",
    category: "",
    lat: "",
    lng: "",
    description : "",
    address : "",
    about : "",
    about_image_path: [],
    open_time : "",
    close_time : "",
    phone : "",
    price : "" ,
    price_image_path: [],
    icon_path : "",
  });
  const iconInputRef = useRef(null);

  // ⭐  Edit Point icon
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);

  // ⭐ Edit Category Form
  const [editCatId, setEditCatId] = useState(null);
  const [catForm, setCatForm] = useState({
    id: "",
    name_en: "",
    name_th: "",
  });

  // ⭐ Upload About Image
  const [aboutFiles, setAboutFiles] = useState([]);
  const [aboutPreview, setAboutPreview] = useState([]);
  const aboutInputRef = useRef(null);

  // ⭐ Upload Price Image
  const [priceFiles, setPriceFiles] = useState([]);
  const [pricePreview, setPricePreview] = useState([]);
  const priceInputRef = useRef(null);

  useEffect(() => {
    loadData();
  }, []);

  // ⭐ Load data
  const loadData = async () => {
    try {
      setLoading(true);
      const [cRes, pRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/points"),
      ]);

      if (!cRes.ok || !pRes.ok) throw new Error("Failed to load data.");

      const c = await cRes.json();
      const p = await pRes.json();

      setCategories(Array.isArray(c) ? c : []);
      setPoints(Array.isArray(p) ? p : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ⭐ Delete point
  const deletePoint = async (id) => {
    const c = await confirmAlert(`ต้องการลบจุดนี้หรือไม่?`);
    if (!c.isConfirmed) return;

    await fetch("/api/points/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    loadData();
  };

  // ⭐ Delete category
  const deleteCategory = async (id) => {
    const c = await confirmAlert(`ต้องการลบหมวดหมู่นี้หรือไม่?`);
    if (!c.isConfirmed) return;

    await fetch("/api/categories/delete", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    loadData();
  };

  //#region  stage Edit points
  // ⭐ =======================
  //     EDIT POINT
  // ===========================
  const startEdit = (pt) => {
    setEditId(pt.id);
    setEditForm({
      id: pt.id,
      name: pt.name,
      category: pt.category,
      lat: pt.lat,
      lng: pt.lng,
      description : pt.description,
      address : pt.address,
      about : pt.about,
      open_time : pt.open_time,
      close_time : pt.close_time,
      phone : pt.phone,
      price : pt.price,
      icon_path : pt.icon_path || "",
      about_image_path: pt.about_image_path || "",
      price_image_path: pt.price_image_path || "",
    });
    setPreview( pt.icon_path ? getIconUrl(pt.icon_path) : null);
    setAboutPreview(
      Array.isArray(pt.about_image_path)
        ? pt.about_image_path.map(p => getIconUrl(p))
        : []
    );
    setPricePreview(
      Array.isArray(pt.price_image_path)
        ? pt.price_image_path.map(p => getIconUrl(p))
        : []
    );
  };

  const saveEdit = async () => {

    let iconPath = editForm.icon_path; // ใช้ path เดิมก่อน
    let aboutImagePaths = [...editForm.about_image_path];
    let priceImagePaths  = [...editForm.price_image_path];

    // ⭐ upload ABOUT images (MULTI)
    if (aboutFiles.length > 0) {
      const fd = new FormData();
      aboutFiles.forEach(f => fd.append("files", f));
      fd.append("pointId", editForm.id);
      fd.append("type", "about");

      const res = await fetch("/api/upload-point-image", {
        method: "POST",
        body: fd,
      });

      const d = await res.json();
      if (!d.ok) return errorAlert(d.error);

      aboutImagePaths = d.paths; // ⭐ backend ส่ง array กลับมา
    }

    // ⭐ upload PRICE images (MULTI)
    if (priceFiles.length > 0) {
      const fd = new FormData();
      priceFiles.forEach(f => fd.append("files", f));
      fd.append("pointId", editForm.id);
      fd.append("type", "price");

      const res = await fetch("/api/upload-point-image", {
        method: "POST",
        body: fd,
      });

      const d = await res.json();
      if (!d.ok) return errorAlert(d.error);

      priceImagePaths = d.paths;
    }

    // ⭐ ถ้ามีไฟล์ใหม่ → upload ก่อน
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("pointId", editForm.id);

      const uploadRes = await fetch("/api/upload-icon", {
        method: "POST",
        body: formData,
      });

      const uploadData = await uploadRes.json();

      if (!uploadData.ok) {
        errorAlert("❌ Upload icon ไม่สำเร็จ: " + uploadData.error);
        return;
      }

      iconPath = uploadData.path; // ⭐ เอา path ใหม่มาใช้!
    }

    const res = await fetch("/api/points/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editForm,
        icon_path:iconPath,
        about_images: aboutImagePaths,
        price_images: priceImagePaths,
       }),
    });

    const data = await res.json();

    if (data.ok) {
      successAlert("บันทึกสำเร็จ!");
      setEditId(null);
      loadData();
    } else {
      errorAlert("❌ " + data.error);
    }
  };

  const cancelEdit = () => setEditId(null);
  //#endregion

  //#region  state Edit Category  
  // ⭐ =======================
  //     EDIT CATEGORY
  // ===========================
  const startEditCategory = (cat) => {
    setEditCatId(cat.id);

    setCatForm({
      id: cat.id,
      name_en: cat.name_en,
      name_th: cat.name_th,
    });
  };

  const saveCategory = async () => {
    const res = await fetch("/api/categories/update", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catForm),
    });

    const data = await res.json();

    if (data.ok) {
      successAlert("บันทึกหมวดสำเร็จ!");
      setEditCatId(null);
      loadData();
    } else {
      errorAlert("❌ " + data.error);
    }
  };

  const cancelEditCategory = () => setEditCatId(null);
  //#endregion

  // #region ⭐ Loading
  if (loading) {
    return (
      <>
        <Header />
        <div className="flex justify-center mt-28">
          <div className="h-14 w-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="text-center text-red-600 mt-20">{error}</div>
      </>
    );
  }
  // #endregion 

  const icon = (cat) => {
    const map = {
      "Activities": "🎢",
      "Dining & Café": "🍽️",
      "Photo Spot / Viewpoint": "📸",
      "Facilities": "🏠",
      "Company": "🏢",
    };

    return map[cat.name_en] || "📍"; // default icon
  };

  // ===========================================
  // ⭐ Upload Icon (100KB)
  // ===========================================
  const handleIconChange = (f) => {
    if (!f) return;
    const MAX = 500 * 1024;

    if (f.size > MAX) {
      errorAlert("❌ Icon ต้องไม่เกิน 100KB");
      if (iconInputRef.current) iconInputRef.current.value = "";
      return;
    }

    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  //  Upload Image (500KB) multi file
  const handleImageChange = async (files, type) => {
    const MAX = 500 * 1024;

    const processedFiles = [];

    for (const f of Array.from(files)) {
      // ❌ ไม่ใช่รูป
      if (!f.type.startsWith("image/")) {
        errorAlert("❌ อนุญาตเฉพาะไฟล์รูป");
        continue;
      }

      try {
        const compressed = await resizeAndCompressImage(f, {
          maxWidth: 1280,
          maxHeight: 1280,
          quality: 0.75,
          mimeType: "image/jpeg",
        });

        if (compressed.size > MAX) {
          errorAlert("❌ รูปหลังบีบอัดยังเกิน 500KB");
          continue;
        }

        processedFiles.push(compressed);
      } catch (err) {
        console.error(err);
        errorAlert("❌ ไม่สามารถประมวลผลรูปได้");
      }
    }

    if (processedFiles.length === 0) return;

    if (type === "about") {
      setAboutFiles(processedFiles);
      setAboutPreview(processedFiles.map(f => URL.createObjectURL(f)));
    }

    if (type === "price") {
      setPriceFiles(processedFiles);
      setPricePreview(processedFiles.map(f => URL.createObjectURL(f)));
    }
  };

  const resizeAndCompressImage = (
    file,
    {
      maxWidth = 1280,
      maxHeight = 1280,
      quality = 0.8, // 0–1
      mimeType = "image/jpeg",
    } = {}
    ) => {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) {
        return reject(new Error("Not an image file"));
      }

      const img = new Image();
      const reader = new FileReader();

      reader.onload = (e) => {
        img.src = e.target.result;
      };

      img.onload = () => {
        let { width, height } = img;

        // 🔧 คำนวณ resize โดยรักษา ratio
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("Canvas export failed"));

            const newFile = new File([blob], file.name, {
              type: mimeType,
              lastModified: Date.now(),
            });

            resolve(newFile);
          },
          mimeType,
          quality
        );
      };

      img.onerror = reject;
      reader.onerror = reject;

      reader.readAsDataURL(file);
    });
  };

  // ⭐ =======================
  //       MAIN UI
  // ==========================
  return (
    <>
      <Header />
      <div className="p-8 max-w-5xl mx-auto mt-16">
        <h1 className="text-3xl font-bold mb-6 text-blue-700">Manage Data</h1>

        <div className="grid grid-cols-1 gap-6">
          {categories.map((cat) => {
            const pointsInCat = points.filter((pt) => pt.category === cat.id);
            const isOpen = openCategory === cat.id;

            return (
              <div
                key={cat.id}
                className="border rounded-xl shadow p-5 bg-white hover:shadow-lg transition cursor-pointer"
                onClick={() => setOpenCategory(isOpen ? null : cat.id)}
              >
                {/* CATEGORY HEADER */}
                {editCatId === cat.id ? (
                  <div className="space-y-2">
                    <label className="w-32 text-sm font-semibold">Name (EN)</label>
                    <input
                      className="w-full border p-2 rounded"
                      value={catForm.name_en}
                      onChange={(e) =>
                        setCatForm({ ...catForm, name_en: e.target.value })
                      }
                    />

                    <label className="w-32 text-sm font-semibold">Name (TH)</label>
                    <input
                      className="w-full border p-2 rounded"
                      value={catForm.name_th}
                      onChange={(e) =>
                        setCatForm({ ...catForm, name_th: e.target.value })
                      }
                    />

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-3 py-1 bg-green-600 text-white rounded"
                        onClick={(e) => {
                          e.stopPropagation();
                          saveCategory();
                        }}
                      >
                        Save
                      </button>
                      <button
                        className="px-3 py-1 bg-gray-500 text-white rounded"
                        onClick={(e) => {
                          e.stopPropagation();
                          cancelEditCategory();
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{icon(cat)}</span>
                      <h2 className="text-xl font-bold">
                        {cat.name_en} —  {cat.name_th}
                      </h2>
                    </div>

                    <div className="flex gap-2">
                      {pointsInCat.length === 0 && (
                        <>
                          <button
                            className="px-3 py-1 bg-yellow-500 text-white rounded"
                            onClick={(e) => {
                              e.stopPropagation();
                              startEditCategory(cat);
                            }}
                          >
                            Edit
                          </button>

                          <button
                            className="px-3 py-1 bg-red-600 text-white rounded"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteCategory(cat.id);
                            }}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* POINT LIST */}
                {isOpen && (
                  <div className="mt-4 border-t pt-4">
                    {pointsInCat.length === 0 ? (
                      <p className="text-gray-400 italic">
                        ยังไม่มีจุดย่อยในหมวดนี้
                      </p>
                    ) : (
                      pointsInCat.map((pt) => (
                        <div
                          key={pt.id}
                          className="p-4 border rounded-lg bg-gray-50 mb-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {editId === pt.id ? (
                            <div className="space-y-3">

                              {/* NAME */}
                              <label className="text-sm font-semibold">Name</label>
                              <input
                                className="w-full border p-2 rounded"
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              />

                              {/* CATEGORY */}
                              <label className="text-sm font-semibold">Category</label>
                              <select
                                className="w-full border p-2 rounded"
                                value={editForm.category}
                                onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                              >
                                <option value="">Select...</option>
                                {categories.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.name_en} — {c.name_th}
                                  </option>
                                ))}
                              </select>

                              {/* LATITUDE */}
                              <label className="text-sm font-semibold">Latitude</label>
                              <input
                                type="number"
                                step="0.000001"
                                className="w-full border p-2 rounded"
                                value={editForm.lat}
                                onChange={(e) => setEditForm({ ...editForm, lat: e.target.value })}
                              />

                              {/* LONGITUDE */}
                              <label className="text-sm font-semibold">Longitude</label>
                              <input
                                type="number"
                                step="0.000001"
                                className="w-full border p-2 rounded"
                                value={editForm.lng}
                                onChange={(e) => setEditForm({ ...editForm, lng: e.target.value })}
                              />

                              {/* ADDRESS */}
                              <label className="text-sm font-semibold">Address</label>
                              <textarea
                                className="w-full border p-2 rounded"
                                value={editForm.address || ""}
                                onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                              />

                              {/* ABOUT */}
                              <label className="text-sm font-semibold">About</label>
                              <textarea
                                className="w-full border p-2 rounded"
                                value={editForm.about || ""}
                                onChange={(e) => setEditForm({ ...editForm, about: e.target.value })}
                              />

                              {/* ABOUT Image */}  
                              <label className="text-sm font-semibold">About Image</label>
                              {aboutPreview.length > 0 && (
                                <div className="grid grid-cols-3 gap-2">
                                  {aboutPreview.map((src, i) => (
                                    <img
                                      key={i}
                                      src={src}
                                      className="w-full h-32 object-cover rounded border"
                                    />
                                  ))}
                                </div>
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                ref={aboutInputRef}
                                onChange={(e) => handleImageChange(e.target.files, "about")}
                                className="w-full border p-2 rounded"
                              />
                              <p className="text-xs text-gray-500">
                                ไฟล์รูปต้องมีขนาดไม่เกิน <b>500 KB</b>
                              </p>

                              {/* PRICE */}
                              <label className="text-sm font-semibold">Price</label>
                              <textarea
                                className="w-full border p-2 rounded"
                                value={editForm.price || ""}
                                onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                              />

                              {/* PRICE Image */}
                              <label className="text-sm font-semibold">Price Image</label>
                              {pricePreview.length > 0 && (
                                <div className="grid grid-cols-3 gap-2">
                                  {pricePreview.map((src, i) => (
                                    <img
                                      key={i}
                                      src={src}
                                      className="w-full h-32 object-cover rounded border"
                                    />
                                  ))}
                                </div>
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                ref={priceInputRef}
                                onChange={(e) => handleImageChange(e.target.files, "price")}
                                className="w-full border p-2 rounded"
                              />
                              <p className="text-xs text-gray-500">
                                ไฟล์รูปต้องมีขนาดไม่เกิน <b>500 KB</b>
                              </p>

                              {/* OPEN/CLOSE TIME */}
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="text-sm font-semibold">Open Time</label>
                                  <input
                                    type="time"
                                    className="w-full border p-2 rounded"
                                    value={editForm.open_time || ""}
                                    onChange={(e) => setEditForm({ ...editForm, open_time: e.target.value })}
                                  />
                                </div>

                                <div>
                                  <label className="text-sm font-semibold">Close Time</label>
                                  <input
                                    type="time"
                                    className="w-full border p-2 rounded"
                                    value={editForm.close_time || ""}
                                    onChange={(e) => setEditForm({ ...editForm, close_time: e.target.value })}
                                  />
                                </div>
                              </div>

                              {/* PHONE */}
                              <label className="text-sm font-semibold">Phone</label>
                              <input
                                className="w-full border p-2 rounded"
                                value={editForm.phone || ""}
                                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                              />

                              {/* DESCRIPTION */}
                              <label className="text-sm font-semibold">Description</label>
                              <textarea
                                className="w-full border p-2 rounded"
                                value={editForm.description || ""}
                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                              />

                              {/* Icon */}
                              {preview && (
                                <div className="flex justify-center">
                                  <img
                                    src={preview}
                                    alt="icon preview"
                                    className="w-20 h-20 rounded-lg object-contain border bg-white"
                                  />
                                </div>
                              )}

                              <input
                                type="file"
                                accept="image/*"
                                ref={iconInputRef}
                                onChange={(e) => handleIconChange(e.target.files[0])}
                                className="w-full p-3 border rounded"
                              />
                              <p className="text-xs text-gray-500">
                                ไฟล์รูปต้องมีขนาดไม่เกิน <b>100 KB</b>
                              </p>

                              {/* BUTTONS */}
                              <div className="flex gap-2 pt-2">
                                <button
                                  className="px-4 py-2 bg-green-600 text-white rounded"
                                  onClick={saveEdit}
                                >
                                  Save
                                </button>

                                <button
                                  className="px-4 py-2 bg-gray-500 text-white rounded"
                                  onClick={cancelEdit}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>

                          ) : (
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-3">

                                <div>
                                  <p className="font-semibold">{pt.name}</p>
                                  <p className="text-xs text-gray-500">
                                    {pt.id}
                                  </p>
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <button
                                  onClick={() => startEdit(pt)}
                                  className="px-3 py-1 bg-yellow-500 text-white rounded"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => deletePoint(pt.id)}
                                  className="px-3 py-1 bg-red-500 text-white rounded"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
