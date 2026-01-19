"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";

const menuItems = [
  {
    label: "Agendamentos",
    href: "/client/appointment",
    icon: {
      active: "/images/linhas-de-calendario-branco.png",
      inactive: "/images/linhas-de-calendario-preto.png",
    },
  },
  {
    label: "Logs",
    href: "/client/logs",
    icon: {
      active: "/images/verificacao-de-lista-branco.png",
      inactive: "/images/verificacao-de-lista-preto.png",
    },
  },
  {
    label: "Minha conta",
    href: "/client/myCount",
    icon: {
      active: "/images/do-utilizador-branco.png",
      inactive: "/images/do-utilizador-preto.png",
    },
  },
];

export default function ClientSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState("Usuário");
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    if (storedName) {
      setUserName(storedName);
    }
  }, []);

  const handleLogout = () => {
    Cookies.remove("token");
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    sessionStorage.clear();

    router.push("/client/login");
  };

  return (
    <aside
      className="
        bg-[#F6F4F1] border-r border-[#D7D7D7] flex flex-col font-montserrat
        h-full min-h-screen
        w-[72px] sm:w-[260px] transition-all duration-300
      "
    >
      {/* Topo com logo e menu */}
      <div className="py-6">
        {/* Logo */}
        <div className="px-4 mb-6 flex justify-center sm:justify-start">
          <Image src="/images/Group.svg" alt="Logo" width={40} height={40} />
        </div>

        <div className="w-full h-px bg-[#D7D7D7] mb-6" />

        {/* Menu */}
        <nav className="flex flex-col gap-4 px-[12px]">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                title={item.label}
                className={`group flex items-center h-[44px] rounded-[5px] transition ${
                  isActive
                    ? "bg-black text-white font-semibold"
                    : "text-black hover:bg-black hover:text-white"
                }`}
              >
                <div className="pl-[8px] pr-[6px]">
                  <Image
                    src={isActive ? item.icon.active : item.icon.inactive}
                    alt={item.label}
                    width={20}
                    height={20}
                  />
                </div>

                <span className="hidden sm:inline text-sm pl-[4px]">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex-1 bg-[#F6F4F1]" />

      <div className="w-full">
        <div className="w-full h-px bg-[#D7D7D7]" />
        <div className="px-4 py-4 flex items-center justify-center sm:justify-between">
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-black">{userName}</p>
            <p className="text-xs text-gray-500">Cliente</p>
          </div>
          <button onClick={() => setShowLogout(true)}>
            <Image
              src="/images/chevron-down.png"
              alt="Menu"
              width={16}
              height={16}
            />
          </button>
        </div>
      </div>
      {/* Modal de logout */}
      {showLogout && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-md shadow-lg p-6 w-[90%] max-w-[320px]">
            <p className="text-center text-black font-medium mb-4">
              Deseja sair da conta?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowLogout(false)}
                className="px-4 py-2 rounded-md border border-gray-400 text-black hover:bg-gray-100"
              >
                Cancelar
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-md bg-black text-white hover:bg-gray-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
