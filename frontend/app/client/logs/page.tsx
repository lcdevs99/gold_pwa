"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Header from "@/components/client/header";
import ClientSidebar from "@/components/client/clientSidebar";
import Image from "next/image";
import api from "@/services/api";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

interface LogAtividade {
  id: number;
  action: string;
  timestamp: string;
  User: {
    nome: string;
    sobrenome: string;
    role: "admin" | "client";
  };
}

export default function LogsPage() {
  const router = useRouter();
  const [logs, setLogs] = useState<LogAtividade[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const token = Cookies.get("token");

    if (!token) {
      router.push("/client/login");
      return;
    }

    const fetchLogs = async () => {
      try {
        const res = await api.get("/client/logs", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const logsData: LogAtividade[] = res.data.logs || [];
        setLogs(logsData);
      } catch (error) {
        console.error("Erro ao buscar logs:", error);
      }
    };

    fetchLogs();
  }, [router]);

  const filteredLogs = logs.filter((log) => {
    const matchData =
      !selectedDate ||
      (log.timestamp &&
        new Date(log.timestamp).toDateString() === selectedDate.toDateString());

    const matchRole = log.User?.role === "client";

    const moduleName = log.action.toLowerCase().includes("agendamento")
      ? "Agendamento"
      : "Minha Conta";

    const search = searchTerm.toLowerCase();
    const matchSearch =
      !searchTerm ||
      log.action.toLowerCase().includes(search) ||
      moduleName.toLowerCase().includes(search);

    return matchData && matchRole && matchSearch;
  });

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-shrink-0">
        <ClientSidebar />
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        <Header title="Logs" />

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
                    placeholder="Filtre por tipo de atividade ou Módulo"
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
                      <th className="py-5 px-4 min-w-[271px] font-bold text-black">
                        Tipo de atividade
                      </th>
                      <th className="py-5 px-4 min-w-[164px] font-bold text-black">
                        Módulo
                      </th>
                      <th className="py-5 px-2 min-w-[183px] font-bold text-black">
                        <div className="flex items-center">
                          <span>Data e horário</span>
                          <Image
                            src="/images/arrowsDownUp.png"
                            alt="Ordenar"
                            width={18}
                            height={18}
                            className="ml-1"
                          />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.length === 0 ? (
                      <tr>
                        <td
                          colSpan={3}
                          className="py-7 px-4 text-center text-gray-500"
                        >
                          Nenhum log encontrado
                        </td>
                      </tr>
                    ) : (
                      filteredLogs.map((item) => {
                        const dataFormatada = new Date(
                          item.timestamp,
                        ).toLocaleDateString("pt-BR");
                        const horaFormatada = new Date(
                          item.timestamp,
                        ).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        });

                        return (
                          <tr
                            key={item.id}
                            className="border-b border-gray-200"
                          >
                            {/* Tipo de atividade */}
                            <td className="py-7 px-4 min-w-[250px] font-normal text-black">
                              <span
                                style={{
                                  background: "#F6F4F1",
                                  border: "1px solid #D7D7D7",
                                  padding: "4px 8px",
                                  borderRadius: "60px",
                                  display: "inline-block",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {item.action}
                              </span>
                            </td>

                            {/* Módulo */}
                            <td className="py-7 px-4 min-w-[250px] font-normal text-black">
                              <span
                                className="inline-flex items-center gap-2"
                                style={{
                                  background: "#F6F4F1",
                                  border: "1px solid #D7D7D7",
                                  padding: "4px 10px",
                                  borderRadius: "60px",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {item.action
                                  .toLowerCase()
                                  .includes("agendamento") ? (
                                  <>
                                    <Image
                                      src="/images/linhas-de-calendario-preto.png"
                                      alt="Agendamento"
                                      width={16}
                                      height={16}
                                    />
                                    Agendamento
                                  </>
                                ) : (
                                  <>
                                    <Image
                                      src="/images/do-utilizador-preto.png"
                                      alt="Minha Conta"
                                      width={16}
                                      height={16}
                                    />
                                    Minha Conta
                                  </>
                                )}
                              </span>
                            </td>

                            {/* Data e horário */}
                            <td className="py-7 px-4 min-w-[250px] font-normal text-black">
                              <span
                                style={{
                                  background: "#F6F4F1",
                                  border: "1px solid #D7D7D7",
                                  padding: "4px 8px",
                                  borderRadius: "60px",
                                  display: "inline-block",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {dataFormatada} às {horaFormatada}
                              </span>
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
