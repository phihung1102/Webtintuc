import Sidebar from "./sidebar";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 p-5 bg-gray-100">
        <Outlet /> 
      </div>
    </div>
  );
}
