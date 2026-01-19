"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Header from "@/components/admin/header";
import AdminSidebar from "@/components/admin/adminSidebar";
import Image from "next/image";
import api from "@/services/api";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

interface User {
  id: number;
  nome: string;
  sobrenome: string;
  email: string;
  cep: string;
  endereco: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  status: "active" | "inactive";
  dataCadastro: string;
  createdAt: string;
  updatedAt: string;
  permissoes: string[];
}
export default function ClientsPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    const fetchUsers = async () => {
      try {
        const res = await api.get("/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const usersData: User[] = res.data.users || [];

        const usersWithPermissoes = usersData.map((u) => ({
          ...u,
          permissoes: ["visualizar", "editar"],
        }));

        setUsers(usersWithPermissoes);
      } catch (error) {
        console.error("Erro ao buscar usuários:", error);
      }
    };

    fetchUsers();
  }, [router]);

  const updateUserStatus = async (
    userId: number,
    status: "active" | "inactive",
  ) => {
    const token = Cookies.get("token");
    try {
      await api.put(
        `/admin/users/${userId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
    }
  };

  const updateUserPermissoes = async (
    userId: number,
    permissoes: ("agendamento" | "logs")[],
  ) => {
    const token = Cookies.get("token");
    try {
      await api.put(
        `/admin/users/${userId}/permissoes`,
        { permissoes },
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch (error) {
      console.error("Erro ao atualizar permissões:", error);
    }
  };

  const filteredUsers = users.filter((u) => {
    const fullName = `${u.nome ?? ""} ${u.sobrenome ?? ""}`.toLowerCase();

    const matchNome = fullName.includes(searchTerm.toLowerCase());

    const matchData =
      !selectedDate ||
      (u.dataCadastro &&
        new Date(u.dataCadastro).toDateString() ===
          selectedDate.toDateString());

    return matchNome && matchData;
  });

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-shrink-0">
        <AdminSidebar />
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        <Header title="Clientes" />

        <div className="mt-6 px-2 sm:px-4 md:px-6">
          <div className="flex flex-col border border-gray-300 rounded-md bg-white p-4 sm:p-6 h-[75vh]">
            {/* Filtros */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center flex-1">
                {/* Filtro por nome */}
                <div className="relative w-full sm:w-[400px]">
                  <Image
                    src="/images/search-2-line.png"
                    alt="Pesquisar"
                    width={18}
                    height={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-60"
                  />
                  <input
                    type="text"
                    placeholder="Filtre por nome"
                    value={searchTerm ?? ""}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border border-gray-300 pl-10 pr-3 py-2 rounded-md w-full text-sm placeholder:text-gray-400"
                  />
                </div>

                {/* Filtro por data */}
                <div className="relative w-full sm:w-[160px]">
                  <DatePicker
                    selected={selectedDate}
                    onChange={(date: Date | null) => setSelectedDate(date)}
                    placeholderText="Selecione"
                    dateFormat="dd/MM/yyyy"
                    className="border border-gray-300 px-3 py-2 rounded-md text-sm w-full font-[Montserrat]"
                    calendarClassName="font-[Montserrat]"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    onClick={() =>
                      (
                        document.querySelector(
                          ".react-datepicker__input-container input",
                        ) as HTMLInputElement
                      )?.focus()
                    }
                    aria-label="Abrir calendário"
                  >
                    <Image
                      src="/images/calendario 1.png"
                      alt=""
                      width={18}
                      height={18}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="w-full h-[1px] bg-gray-300 mb-4" />

            {/* Tabela */}
            <div className="flex-1 min-h-0 overflow-auto">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left font-[Montserrat]">
                  <thead>
                    <tr className="text-gray-600 border-b border-gray-300">
                      <th className="py-5 px-2 min-w-[183px] font-bold text-black">
                        <div className="flex items-center">
                          <span>Data de cadastro</span>
                          <Image
                            src="/images/arrowsDownUp.png"
                            alt="Ordenar"
                            width={18}
                            height={18}
                            className="ml-1"
                          />
                        </div>
                      </th>
                      <th className="py-5 px-4 min-w-[348px] font-bold text-black">
                        Nome
                      </th>
                      <th className="py-5 px-4 min-w-[271px] font-bold text-black">
                        Endereço
                      </th>
                      <th className="py-5 px-4 min-w-[164px] font-bold text-black">
                        Permissões
                      </th>
                      <th className="py-5 px-4 min-w-[86px] font-bold text-black">
                        <div className="ml-[60px]">Status</div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-7 px-4 text-center text-gray-500"
                        >
                          Nenhum agendamento encontrado
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((item) => {
                        const dataFormatada = new Date(
                          item.dataCadastro,
                        ).toLocaleDateString("pt-BR");
                        const horaFormatada = new Date(
                          item.dataCadastro,
                        ).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        });

                        return (
                          <tr
                            key={item.id}
                            className="border-b border-gray-200"
                          >
                            {/* Data agendamento */}
                            <td className="py-7 px-2 min-w-[183px] font-normal">
                              {dataFormatada} às {horaFormatada}
                            </td>

                            {/* Nome */}
                            <td className="py-7 px-4 min-w-[348px] font-bold">
                              {item.nome} {item.sobrenome}
                              <div className="text-xs text-gray-500 font-normal">
                                {item.nome === "Super" ? "Admin" : "Cliente"}
                              </div>
                            </td>
                            {/* Endereco */}
                            <td className="py-7 px-4 min-w-[348px] font-normal text-black">
                              {`R. ${item.endereco} nº${item.numero}, ${item.bairro}`}
                              <div className="text-sm font-normal text-black">
                                {`${item.cidade} - ${item.estado}`}
                              </div>
                            </td>

                            {/* Botões de permissões */}
                            <td className="py-7 px-4 min-w-[271px]">
                              <div className="flex gap-2 mt-3">
                                {/* Botão Agendamentos */}
                                <button
                                  className={`text-sm font-bold px-3 py-2 rounded-full border ${
                                    item.permissoes?.includes("agendamento")
                                      ? "bg-black text-white border-transparent"
                                      : "bg-white text-black border-black"
                                  }`}
                                  onClick={() => {
                                    updateUserPermissoes(item.id, [
                                      "agendamento",
                                    ]);
                                    setUsers((prev) =>
                                      prev.map((u) =>
                                        u.id === item.id
                                          ? {
                                              ...u,
                                              permissoes:
                                                u.permissoes?.includes(
                                                  "agendamento",
                                                )
                                                  ? u.permissoes.filter(
                                                      (p) =>
                                                        p !== "agendamento",
                                                    )
                                                  : [
                                                      ...(u.permissoes || []),
                                                      "agendamento",
                                                    ],
                                            }
                                          : u,
                                      ),
                                    );
                                  }}
                                >
                                  Agendamentos
                                </button>

                                {/* Botão Logs */}
                                <button
                                  className={`text-sm font-bold px-3 py-2 rounded-full border ${
                                    item.permissoes?.includes("logs")
                                      ? "bg-black text-white border-transparent"
                                      : "bg-white text-black border-black"
                                  }`}
                                  onClick={() => {
                                    updateUserPermissoes(item.id, ["logs"]);

                                    setUsers((prev) =>
                                      prev.map((u) =>
                                        u.id === item.id
                                          ? {
                                              ...u,
                                              permissoes:
                                                u.permissoes?.includes("logs")
                                                  ? u.permissoes.filter(
                                                      (p) => p !== "logs",
                                                    )
                                                  : [
                                                      ...(u.permissoes || []),
                                                      "logs",
                                                    ],
                                            }
                                          : u,
                                      ),
                                    );
                                  }}
                                >
                                  Logs
                                </button>
                              </div>
                            </td>

                            {/* Status */}
                            <td className="py-7 px-4 min-w-[150px]">
                              {/* Botão de status */}
                              <button
                                onClick={() => {
                                  const newStatus =
                                    item.status === "active"
                                      ? "inactive"
                                      : "active";
                                  updateUserStatus(item.id, newStatus);

                                  setUsers((prev) =>
                                    prev.map((u) =>
                                      u.id === item.id
                                        ? { ...u, status: newStatus }
                                        : u,
                                    ),
                                  );
                                }}
                                style={{
                                  border: "none",
                                  background: "transparent",
                                  padding: 0,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: "69px",
                                  height: "27px",
                                  marginBottom: "8px",
                                  marginLeft: "45px",
                                }}
                              >
                                <img
                                  src={
                                    item.status === "active"
                                      ? "/images/Frame1707478011Preto.png"
                                      : "/images/Table Cell.png"
                                  }
                                  alt={
                                    item.status === "active"
                                      ? "Ativo"
                                      : "Inativo"
                                  }
                                  style={
                                    item.status === "active"
                                      ? {
                                          width: "71%",
                                          height: "79%",
                                          borderRadius: "60px",
                                          objectFit: "cover",
                                        }
                                      : {
                                          width: "100%",
                                          height: "100%",
                                          borderRadius: "60px",
                                          objectFit: "cover",
                                        }
                                  }
                                />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Paginação */}
          <div className="flex justify-center items-center pt-6 gap-2">
            <button className="w-6 h-8 bg-black text-white rounded-md text-sm flex items-center justify-center transform transition hover:-translate-y-1">
              &lt;
            </button>
            <button className="w-10 h-12 bg-black text-white rounded-md text-sm flex items-center justify-center transform transition hover:-translate-y-1">
              1
            </button>
            <button className="w-6 h-8 bg-black text-white rounded-md text-sm flex items-center justify-center transform transition hover:-translate-y-1">
              &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
