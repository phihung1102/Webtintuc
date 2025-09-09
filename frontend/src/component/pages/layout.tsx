import { Outlet } from "react-router-dom";
import Header from "./master/header";
import Footer from "./master/footer";

type LayoutProps = {
  user: { id: number; name: string; email: string; role: string; token?: string } | null;
  setUser: React.Dispatch<React.SetStateAction<any>>;
};

export default function Layout({ user, setUser }: LayoutProps) {
  return (
    <div className="flex flex-col">
      {/* Header chung */}
      <Header user={user} setUser={setUser} />

      {/* Nội dung từng page */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>

      {/* Footer chung */}
      <Footer />
    </div>
  );
}
