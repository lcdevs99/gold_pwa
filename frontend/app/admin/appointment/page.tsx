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

interface Appointment {
  id: number;
  userId: number;
  salaId: number;
  data: string;
  horario: string;
  nomeCompleto: string;
  status: "pending" | "confirmed" | "cancelled";
}
export default function AgendamentoPage() {
  const router = useRouter();
  const [modalAberto, setModalAberto] = useState(false);
  const [agendamentos, setAgendamentos] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [salas, setSalas] = useState<number[]>([]);


  const [searchTerm, setSearchTerm] = useState("");

  const handleConfirm = async (id: number) => {
    try {
      const token = Cookies.get("token");
      await api.put(
        `/admin/appointments/${id}/status`,
        { status: "confirmed" },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setAgendamentos((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: "confirmed" } : item,
        ),
      );
    } catch (error) {
      console.error("Erro ao confirmar:", error);
    }
  };

  const handleCancel = async (id: number) => {
    try {
      const token = Cookies.get("token");
      await api.put(
        `/admin/appointments/${id}/status`,
        { status: "cancelled" },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setAgendamentos((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: "cancelled" } : item,
        ),
      );
    } catch (error) {
      console.error("Erro ao cancelar:", error);
    }
  };

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    const fetchAgendamentos = async () => {
      try {
        const res = await api.get("/admin/appointments", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const appointments: Appointment[] = res.data.appointments || [];

        setAgendamentos(appointments);

        const ids: number[] = [
          ...new Set(appointments.map((a) => Number(a.salaId))),
        ];
        setSalas(ids);
      } catch (error) {
        console.error("Erro ao buscar agendamentos:", error);
      }
    };

    fetchAgendamentos();
  }, [router]);

  const filteredAgendamentos = agendamentos.filter((a) => {
    const fullName = (a.nomeCompleto ?? "").toLowerCase();

    const matchNome = fullName.includes(searchTerm.toLowerCase());

    const matchData =
      !selectedDate ||
      new Date(a.data).toDateString() === selectedDate.toDateString();

    return matchNome && matchData;
  });

  return (
    <div className="flex min-h-screen bg-white">
      <div className="flex-shrink-0">
        <AdminSidebar />
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        <Header title="Agendamentos" />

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

              <div className="flex w-full sm:w-auto">
                <button
                  onClick={() => setModalAberto(!modalAberto)}
                  className="bg-black text-white w-full sm:w-[270px] h-[44px] rounded-[5px] text-sm font-medium hover:bg-gray-800 transition"
                >
                  {modalAberto ? "Configurações" : "Ajustes de agendamento"}
                </button>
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
                          <span>Data agendamento</span>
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
                        Sala de agendamento
                      </th>
                      <th className="py-5 px-4 min-w-[164px] font-bold text-black">
                        Status
                      </th>
                      <th className="py-5 px-4 min-w-[86px] font-bold text-black">
                        <div className="ml-[30px]">Ação</div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAgendamentos.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-7 px-4 text-center text-gray-500"
                        >
                          Nenhum agendamento encontrado
                        </td>
                      </tr>
                    ) : (
                      filteredAgendamentos.map((item) => {

                        const dataFormatada = new Date(
                          item.data,
                        ).toLocaleDateString("pt-BR");
                        const horarioFormatado = item.horario?.slice(0, 5);

                        const rowBg =
                          item.status === "pending"
                            ? "#FFFFFF"
                            : item.status === "confirmed"
                              ? "#E6FAF8"
                              : item.status === "cancelled"
                                ? "#FFEAEA"
                                : "transparent";

                        return (
                          <tr
                            key={item.id}
                            className="border-b border-gray-200"
                            style={{ backgroundColor: rowBg }}
                          >
                            {/* Data agendamento */}
                            <td className="py-7 px-2 min-w-[183px] font-normal">
                              {dataFormatada} às {horarioFormatado}
                            </td>

                            {/* Nome */}
                            <td className="py-7 px-4 min-w-[348px] font-bold">
                              {item.nomeCompleto ?? "—"}
                              <div className="text-xs text-gray-500 font-normal">
                                Cliente
                              </div>
                            </td>

                            {/* Sala de agendamento */}
                            <td className="py-7 px-4 min-w-[271px]">
                              <div
                                className="inline-flex items-center justify-center bg-black"
                                style={{
                                  width: "69px",
                                  height: "27px",
                                  borderRadius: "60px",
                                  paddingTop: "6px",
                                  paddingBottom: "6px",
                                  paddingLeft: "10px",
                                  paddingRight: "10px",
                                  gap: "6px",
                                  opacity: 1,
                                }}
                              >
                                <span className="text-white text-sm font-normal">
                                  Sala
                                </span>
                                <span className="text-white text-sm font-bold">
                                  {item.salaId}
                                </span>
                              </div>
                            </td>

                            {/* Status */}
                            <td className="py-7 px-4 min-w-[164px]">
                              <div
                                className="inline-flex items-center justify-center rounded-full px-3 py-1 text-sm font-medium"
                                style={{
                                  width: "120px",
                                  height: "27px",
                                  border:
                                    item.status === "pending"
                                      ? "1px solid #A4AAAD"
                                      : item.status === "confirmed"
                                        ? "1px solid #10C3A9"
                                        : item.status === "cancelled"
                                          ? "1px solid #FF0000"
                                          : "none",
                                  backgroundColor: rowBg,
                                  color:
                                    item.status === "pending"
                                      ? "#6B7280"
                                      : item.status === "confirmed"
                                        ? "#10C3A9"
                                        : item.status === "cancelled"
                                          ? "#FF0000"
                                          : "#000",
                                }}
                              >
                                {item.status === "pending"
                                  ? "Em análise"
                                  : item.status === "confirmed"
                                    ? "Agendado"
                                    : item.status === "cancelled"
                                      ? "Cancelado"
                                      : ""}
                              </div>
                            </td>

                            {/* Ação */}
                            <td className="py-7 px-4 min-w-[86px]">
                              <div className="flex gap-2 justify-center">
                                {item.status === "pending" && (
                                  <>
                                    <button
                                      onClick={() => handleCancel(item.id)}
                                      className="w-[32px] h-[32px] rounded-full bg-black flex items-center justify-center"
                                    >
                                      <Image
                                        src="/images/Vector x.png"
                                        alt="Cancelar"
                                        width={12}
                                        height={12}
                                      />
                                    </button>
                                    <button
                                      onClick={() => handleConfirm(item.id)}
                                      className="w-[32px] h-[32px] rounded-full bg-black flex items-center justify-center"
                                    >
                                      <Image
                                        src="/images/Vector.png"
                                        alt="Confirmar"
                                        width={16}
                                        height={16}
                                      />
                                    </button>
                                  </>
                                )}

                                {item.status === "confirmed" && (
                                  <button
                                    onClick={() => handleCancel(item.id)}
                                    className="w-[32px] h-[32px] rounded-full bg-black flex items-center justify-center"
                                  >
                                    <Image
                                      src="/images/Vector x.png"
                                      alt="Cancelar"
                                      width={12}
                                      height={12}
                                    />
                                  </button>
                                )}
                              </div>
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

          {/* Modal de ajustes de agendamento */}
          {modalAberto && (
            <div className="fixed inset-0 bg-[#000000CC] flex items-center justify-center z-50">
              <div
                className="bg-white rounded-[5px] border border-gray-300 shadow-lg px-6 pt-6 pb-4 relative flex flex-col justify-between"
                style={{ width: "375px", height: "500px" }}
              >
                {/* Header */}
                <div className="flex justify-between items-center w-full">
                  <h2 className="text-lg font-[500]">Ajustes de agendamento</h2>
                  <button
                    onClick={() => setModalAberto(false)}
                    className="text-black hover:text-gray-700 text-3xl font-bold"
                  >
                    ×
                  </button>
                </div>

                <div className="-mx-6 my-3">
                  <div className="w-full h-[1px] bg-gray-300"></div>
                </div>

                {/* Conteúdo */}
                <div className="space-y-4 flex-1">
                  <div>
                    <label className="text-sm text-black">Nome da sala</label>
                    <div className="relative w-full">
                      <select
                        defaultValue={salas[0] ?? ""}
                        className="mt-1 w-full border border-gray-300 rounded-md pr-10 pl-3 py-2 text-sm font-normal appearance-none"
                      >
                        {salas.map((id) => (
                          <option key={id} value={id}>
                            Sala {id}
                          </option>
                        ))}
                      </select>

                      <Image
                        src="/images/chevron-down.png"
                        alt="Abrir lista de salas"
                        width={16}
                        height={16}
                        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-black">
                      Horário Inicial & Final da sala
                    </label>
                    <div className="relative w-full">
                      <input
                        type="text"
                        defaultValue="08:00 - 18:00"
                        className="mt-1 w-full border border-gray-300 rounded-md pr-10 pl-3 py-2 text-sm font-normal"
                      />
                      <Image
                        src="/images/dez-horas 1.png"
                        alt="Ícone horário"
                        width={18}
                        height={18}
                        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-black">
                      Bloco de Horários de agendamento
                    </label>
                    <div className="relative w-full">
                      <select
                        defaultValue="15 minutos"
                        className="mt-1 w-full border border-gray-300 rounded-md pr-10 pl-3 py-2 text-sm font-normal appearance-none"
                      >
                        <option>15 minutos</option>
                        <option>30 minutos</option>
                        <option>45 minutos</option>
                        <option>1 hora</option>
                        <option>1 hora e 15 minutos</option>
                        <option>1 hora e 30 minutos</option>
                        <option>1 hora e 45 minutos</option>
                        <option>2 horas</option>
                      </select>

                      {/* Ícone chevron à direita */}
                      <Image
                        src="/images/chevron-down.png"
                        alt="Abrir opções"
                        width={16}
                        height={16}
                        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    </div>
                  </div>

                  {/* Linha cinza com largura igual ao input acima */}
                  <div className="w-full h-[1px] bg-gray-300 mt-2"></div>

                  {/* Adicionar nova sala */}
                  <div className="pt-2">
                    <button className="text-lg text-black font-[500] hover:underline">
                      + Adicionar nova sala
                    </button>
                  </div>

                  {/* Linha cinza antes do botão salvar */}
                  <div className="-mx-6 mt-4">
                    <div className="w-full h-[1px] bg-gray-300"></div>
                  </div>
                  {/* Botão salvar centralizado */}
                  <div className="flex justify-center pt-4">
                    <button
                      onClick={() => setModalAberto(false)}
                      className="bg-black text-white rounded-[6px] hover:bg-gray-800"
                      style={{
                        width: "326px",
                        height: "44px",
                        paddingTop: "10px",
                        paddingBottom: "10px",
                      }}
                    >
                      Salvar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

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
