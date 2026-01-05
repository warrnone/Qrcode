"use client"; 

import { HashLoader } from "react-spinners";

export default function LoadingPage() {
  return (
    <div className="flex justify-center items-center h-screen bg-gray-50">
      <HashLoader color="#36d7b7" size={50} />
    </div>
  );
}