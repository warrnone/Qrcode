"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Header from "../components/header";
import { confirmAlert, errorAlert, successAlert } from "../components/SwalAlert";
import dynamic from "next/dynamic";
import { isValidPhoneNumber } from "react-phone-number-input";

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import dayjs from 'dayjs';



// ======================================================
// ⭐ Dynamic Components (แก้ Hydration Error)
// ======================================================
const PhoneInput = dynamic(
  () => import("react-phone-number-input"),
  {
    ssr: false,
    loading: () => (
      <>
        <div className="mt-2 text-gray-500 flex items-center gap-2" disabled>
          <div className="h-5 w-5 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
          Loading...
        </div>
      </>
    ),
  }
);
import "react-phone-number-input/style.css";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
import "react-quill-new/dist/quill.snow.css";


// ======================================================
// ⭐ Main Component
// ======================================================
export default function AddPointPage() {

  // 🔥 Reset key ใช้บังคับ component รีเฟรชใหม่ทุกครั้งหลังบันทึก
  const [resetKey, setResetKey] = useState(0);

  const [form, setForm] = useState({
    code: "",
    name: "",
    category: "",
    lat: "",
    lng: "",
    description: "",
    about: "",
    price: "",
    open_time: "",
    close_time: "",
    phone: "",
    address: "",
  });

  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState("");

  const [loadingCat, setLoadingCat] = useState(true);
  const [saving, setSaving] = useState(false);

  // Upload States
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  // เช็ค Error เวลา เลือกน้อย - มาก
  const [timeError, setTimeError] = useState("");
  const [phoneError, setPhoneError] = useState("");


  const iconInputRef = useRef(null);
  const filesInputRef = useRef(null);

  const quillModules = {
    toolbar: [
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ color: [] }, { background: [] }],
      ["clean"],
    ],
  };

  const quillFormats = [
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "color",
    "background",
  ];

  useEffect(() => {
    loadCategories();

    if (!form.open_time || !form.close_time) {
      setTimeError("");
      return;
    }

    if (form.open_time >= form.close_time) {
      setTimeError("❌ เวลาเปิดต้องน้อยกว่าเวลาปิด");
    } else {
      setTimeError("");
    }
  }, [form.open_time, form.close_time]);

  const loadCategories = async () => {
    setLoadingCat(true);
    const res = await fetch("/api/categories");
    const data = await res.json();
    if (Array.isArray(data)) setCategories(data);
    setLoadingCat(false);
  };

  // ===========================================
  // ⭐ Upload Icon (100KB)
  // ===========================================
  const handleIconChange = (f) => {
    if (!f) return;
    const MAX = 100 * 1024;

    if (f.size > MAX) {
      errorAlert("❌ Icon ต้องไม่เกิน 100KB");
      if (iconInputRef.current) iconInputRef.current.value = "";
      return;
    }

    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const removeIcon = () => {
    setFile(null);
    setPreview("");
    if (iconInputRef.current) iconInputRef.current.value = "";
  };

  // ===========================================
  // ⭐ Upload Gallery (Images + Videos)
  // ===========================================
  const handleFiles = (fileList) => {
    const MAX_IMAGE = 300 * 1024;
    const MAX_VIDEO = 40 * 1024 * 1024;

    const newFiles = [];
    const newPreviews = [];

    for (let f of fileList) {
      if (f.type.startsWith("image/") && f.size > MAX_IMAGE) {
        errorAlert(`❌ รูป ${f.name} ใหญ่เกิน 300KB`);
        continue;
      }

      if (f.type.startsWith("video/") && f.size > MAX_VIDEO) {
        errorAlert(`❌ วิดีโอ ${f.name} ใหญ่เกิน 10MB`);
        continue;
      }

      newFiles.push(f);
      newPreviews.push({
        url: URL.createObjectURL(f),
        type: f.type.startsWith("video/") ? "video" : "image",
      });
    }

    setFiles((prev) => [...prev, ...newFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    const f = [...files];
    const p = [...previews];
    f.splice(index, 1);
    p.splice(index, 1);
    setFiles(f);
    setPreviews(p);

    if (f.length === 0 && filesInputRef.current) {
      filesInputRef.current.value = "";
    }
  };

  // ===========================================
  // ⭐ Submit
  // ===========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    // ⭐ Validate Opening Time
    if (form.open_time || form.close_time) {

      if (!form.open_time) {
        errorAlert("❌ กรุณาเลือกเวลาเปิด");
        setSaving(false);
        return;
      }

      if (!form.close_time) {
        errorAlert("❌ กรุณาเลือกเวลาปิด");
        setSaving(false);
        return;
      }

      if (form.open_time >= form.close_time) {
        errorAlert("❌ เวลาเปิดต้องน้อยกว่าเวลาปิด");
        setSaving(false);
        return;
      }
    }


    const c = await confirmAlert("ต้องการบันทึกข้อมูลนี้มั้ย?");
    if (!c.isConfirmed) return;

    setSaving(true);

    // -------------------------
    // Upload Gallery
    // -------------------------
    let uploaded_files = [];
    for (const f of files) {
      const fd = new FormData();
      fd.append("file", f);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });

      const json = await uploadRes.json();
      if (json?.data?.path) {
        uploaded_files.push({
          file: json.data.path,
          type: f.type.startsWith("video/") ? "video" : "image",
        });
      }
    }

    // -------------------------
    // Upload Icon
    // -------------------------
    let icon_path = "";
    if (file) {
      const fd = new FormData();
      fd.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });

      const json = await uploadRes.json();
      if (json?.data?.path) icon_path = json.data.path;
    }

    // -------------------------
    // Save to DB
    // -------------------------
    const res = await fetch("/api/points", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        images: uploaded_files,
        icon_path,
      }),
    });

    const data = await res.json();

    if (!data.ok) {
      errorAlert("❌ " + data.error);
      setMessage("❌ " + data.error);
      setSaving(false);
      return;
    }

    // 🎉 Success
    successAlert("บันทึกสำเร็จ!");
    setMessage("🎉 Point added!");

    // =====================================================
    // ⭐ RESET FORM COMPLETELY
    // =====================================================
    setForm({
      code: "",
      name: "",
      category: "",
      lat: "",
      lng: "",
      description: "",
      about: "",
      price: "",
      open_time: "",
      close_time: "",
      phone: "",
      address: "",
    });

    setFile(null);
    setPreview("");

    setFiles([]);
    setPreviews([]);

    if (iconInputRef.current) iconInputRef.current.value = "";
    if (filesInputRef.current) filesInputRef.current.value = "";

    // ⭐ บังคับให้ ReactQuill / PhoneInput / Select รีเฟรชใหม่
    setResetKey((prev) => prev + 1);

    setSaving(false);
  };

  const convertTo24 = (timeStr) => {
    const d = dayjs(timeStr, ["hh:mm A", "HH:mm"], true); 
    return d.isValid() ? d.format("HH:mm") : "";
  };


  // ==========================================================
  // ⭐ UI Rendering
  // ==========================================================
  return (
    <>
      <Header />

      <div className="max-w-2xl mx-auto p-8 mt-16">

        <Link href="/manage" className="inline-block mb-4 px-4 py-2 text-sm bg-gray-800 text-white rounded-lg hover:bg-black transition">
          📂 Manage Data
        </Link>


        <div className="text-3xl font-bold mb-6 text-blue-700">➕ Add New Point</div>
        <p className="text-blue-900 text-sm leading-relaxed mb-4"> 
         กรุณากรอกข้อมูลของจุดนี้ให้ครบ เพื่อใช้แสดงในระบบแผนที่ภายในพื้นที่
        </p>

        {message && (
          <div className="p-3 mb-4 bg-green-100 text-green-700 rounded">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" key={resetKey}>
          
          {/* ====================================================== */}
          {/* 📌 Basic Info */}
          {/* ====================================================== */}
          <div className="p-4 bg-gray-50 rounded-lg space-y-3">
            <h3 className="font-bold text-gray-700">📌 ข้อมูลพื้นฐาน</h3>

            <input
              placeholder="Point Code (A01, C01)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full p-3 border rounded"
              required
            />

            <input
              placeholder="Point Name (EN)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full p-3 border rounded"
              required
            />

            {/* Select Category */}
            <div>
              <label className="font-semibold flex justify-between">
                Category
                <button
                  type="button"
                  onClick={() => document.getElementById("catModal").showModal()}
                  className="px-3 py-1 text-sm bg-purple-600 text-white rounded"
                >
                  ➕ Add Category
                </button>
              </label>

              {loadingCat ? (
                <div className="mt-2 text-gray-500 flex items-center gap-2">
                  <div className="h-5 w-5 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                  Loading...
                </div>
              ) : (
                <select
                  key={resetKey + "-category"}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full p-3 border rounded mt-1"
                  required
                >
                  <option value="">Select...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      — {c.name_en}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* ====================================================== */}
          {/* ✏ About & Price */}
          {/* ====================================================== */}
          <div className="p-4 bg-blue-50 rounded-lg space-y-3">
            <h3 className="font-bold text-blue-700">📝 About & Price</h3>

            <textarea
              placeholder="รายละเอียดเกี่ยวกับสถานที่นี้..."
              value={form.about}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
              className="w-full p-3 border rounded h-28"
            />

            <label className="font-medium text-sm">Price</label>

            <ReactQuill
              key={resetKey + "-quill"}
              theme="snow"
              value={form.price}
              onChange={(value) => setForm({ ...form, price: value })}
              modules={quillModules}
              formats={quillFormats}
              className="bg-white rounded"
            />
          </div>

          {/* ====================================================== */}
          {/* Contact */}
          {/* ====================================================== */}
          <div className="p-4 bg-green-50 rounded-lg space-y-3">
            <h3 className="font-bold text-green-700">🕐 เวลา & ติดต่อ</h3>

             <div className="grid grid-cols-2 gap-3">
              {/* เวลาเปิด */}
              <div>
                <label className="text-sm font-medium">เวลาเปิด</label>

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <TimePicker
                    ampm={true}                           // ใช้ 24 ชม.
                    format="HH:mm A"
                    value={form.open_time ? dayjs(form.open_time, "hh:mm") : null}
                    onChange={(v) =>
                      setForm({ ...form, open_time: v ? convertTo24(v.format("hh:mm A")) : "" })
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: Boolean(timeError),
                      },
                    }}
                  />
                </LocalizationProvider>
              </div>

              {/* เวลาปิด */}
              <div>
                <label className="text-sm font-medium">เวลาปิด</label>

                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <TimePicker
                    ampm={true}
                    format="HH:mm A"
                    value={form.close_time ? dayjs(form.close_time, "HH:mm") : null}
                    onChange={(v) =>
                      setForm({ ...form, close_time: v ? convertTo24(v.format("hh:mm A")) : "" })
                    }
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: "small",
                        error: Boolean(timeError),
                      },
                    }}
                  />
                </LocalizationProvider>
              </div>

              {timeError && (
                <div className="col-span-2 text-red-600 text-sm font-medium">
                  {timeError}
                </div>
              )}

            </div>
   
            <PhoneInput
              key={resetKey + "-phone"}
              international
              defaultCountry="TH"
              value={form.phone}
              onChange={(value) =>{
                setForm({ ...form, phone: value || "" })
                if (!value) {
                  setPhoneError("กรุณากรอกเบอร์โทร");
                  return;
                }
                if (!isValidPhoneNumber(value)) {
                  setPhoneError("เบอร์โทรไม่ถูกต้อง");
                } else {
                  setPhoneError("");
                }
              }}
              className="w-full p-3 border rounded bg-white"
            />
            {phoneError && (
              <p className="text-red-600 text-sm mt-1">{phoneError}</p>
            )}


            <textarea
              placeholder="ที่อยู่ (เช่น 105 Moo 4, Chaofa Road, T.Wichit, Muang, Phuket 83000)"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full p-3 border rounded"
            />
          </div>

          {/* ====================================================== */}
          {/* Location */}
          {/* ====================================================== */}
          <div className="p-4 bg-yellow-50 rounded-lg space-y-3">
            <h3 className="font-bold text-yellow-700">📍 พิกัด</h3>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="0.000001"
                placeholder="Latitude"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                className="p-3 border rounded"
              />

              <input
                type="number"
                step="0.000001"
                placeholder="Longitude"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                className="p-3 border rounded"
              />
            </div>
          </div>

          {/* ====================================================== */}
          {/* Description */}
          {/* ====================================================== */}
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full p-3 border rounded h-24"
            placeholder="หมายเหตุเพิ่มเติม..."
          />

          {/* ====================================================== */}
          {/* Upload Icon */}
          {/* ====================================================== */}
          <div className="p-4 bg-purple-50 rounded-lg space-y-3">
            <h3 className="font-bold text-purple-700">🎯 Icon logo</h3>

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

            {preview && (
              <div className="relative inline-block">
                <img
                  key={resetKey + "-icon"}
                  src={preview}
                  className="w-28 h-28 object-cover rounded border"
                />
                <button
                  type="button"
                  onClick={removeIcon}
                  className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* ====================================================== */}
          {/* Gallery */}
          {/* ====================================================== */}
          <div className="p-4 bg-pink-50 rounded-lg space-y-3" key={resetKey + "-gallery"}>
            <h3 className="font-bold text-pink-700">🏞 Gallery</h3>

            <input
              type="file"
              accept="image/*,video/*"
              multiple
              ref={filesInputRef}
              onChange={(e) => handleFiles(e.target.files)}
              className="w-full p-3 border rounded"
            />

            <p className="text-sm text-gray-500">
             • รูป ≤ 300KB • วิดีโอ ≤ 40MB • อัปโหลดได้หลายไฟล์
            </p>

            <div className="flex flex-wrap gap-3">
              {previews.map((item, i) => (
                <div key={i} className="relative">
                  {item.type === "image" ? (
                    <img src={item.url} className="w-28 h-28 rounded border" />
                  ) : (
                    <video src={item.url} className="w-28 h-28 rounded border" controls />
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            disabled={saving}
            className={`w-full p-4 rounded-lg text-white text-lg font-bold ${
              saving ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {saving ? "Saving..." : "💾 Save Point"}
          </button>
        </form>

        {/* ====================================================== */}
        {/* CATEGORY MODAL */}
        {/* ====================================================== */}
        <dialog
          id="catModal"
          className="p-6 rounded-xl max-w-md w-full shadow"
          onClick={(e) => {
            const dialog = document.getElementById("catModal");
            if (e.target === dialog) dialog.close();
          }}
        >
          <AddCategoryModal onSaved={loadCategories} />
        </dialog>
      </div>
    </>
  );
}

// ======================================================
// ADD CATEGORY MODAL
// ======================================================
function AddCategoryModal({ onSaved }) {
  const [form, setForm] = useState({ name_en: "", name_th: "" });
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);

    const res = await fetch("/api/categories/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (data.ok) {
      setForm({ name_en: "", name_th: "" });
      onSaved();

      setTimeout(() => {
        document.getElementById("catModal").close();
        successAlert("บันทึกสำเร็จ!");
      }, 150);

    } else {
      setTimeout(() => {
        document.getElementById("catModal").close();
        errorAlert("❌ " + data.error);
      }, 150);
    }

    setSaving(false);
  };

  return (
    <div className="relative">
      <h2 className="text-xl font-bold">➕ Add New Category</h2>

      <button
        onClick={() => {
          document.getElementById("catModal").close();
          setForm({ name_en: "", name_th: "" });
        }}
        className="absolute top-1 right-2 text-gray-600 hover:text-black"
      >
        ✕
      </button>

      <form onSubmit={save} className="space-y-3 mt-4">
        <input
          placeholder="Name (EN)"
          value={form.name_en}
          onChange={(e) => setForm({ ...form, name_en: e.target.value })}
          className="w-full p-2 border rounded"
          required
        />

        <input
          placeholder="Name (TH)"
          value={form.name_th}
          onChange={(e) => setForm({ ...form, name_th: e.target.value })}
          className="w-full p-2 border rounded"
          required
        />

        <button
          disabled={saving}
          className={`w-full p-2 text-white rounded ${
            saving ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  );
}

