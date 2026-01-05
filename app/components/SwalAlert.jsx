"use client";
import Swal from "sweetalert2";

export const successAlert = (msg = "บันทึกสำเร็จ!") => {
  Swal.fire({
    icon: "success",
    title: msg,
    timer: 500,
    showConfirmButton: false,
  });
};

export const errorAlert = (msg = "เกิดข้อผิดพลาด!") => {
  Swal.fire({
    icon: "error",
    title: msg,
  });
};

export const confirmAlert = async (msg = "ยืนยันการลบข้อมูล?") => {
  return await Swal.fire({
    title: msg,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "ใช่",
    cancelButtonText: "ยกเลิก",
  });
};



