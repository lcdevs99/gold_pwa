"use client";

import { useEffect, useState, useRef, forwardRef } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Header from "@/components/client/header";
import ClientSidebar from "@/components/client/clientSidebar";
import Image from "next/image";
import api from "@/services/api";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { validarAgendamento } from "../../utils/client/validations";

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
  const [novaData, setNovaData] = useState<Date | null>(null);
  const [novoHorario, setNovoHorario] = useState("");
  const [novaSalaId, setNovaSalaId] = useState<number>(salas[0] ?? 0);
  const [isDateOpen, setIsDateOpen] = useState(false);

  const handleCancel = async (id: number) => {
    try {
      const token = Cookies.get("token");
      await api.put(
        `/client/appointments/${id}/status`,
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

  const handleCreate = async (novoAgendamento: {
    data: string;
    horario: string;
    salaId: number;
  }) => {
    try {
      const erro = validarAgendamento(
        novoAgendamento.data,
        novoAgendamento.horario,
        novoAgendamento.salaId,
      );
      if (erro) {
        return;
      }

      const token = Cookies.get("token");
      const res = await api.post("/client/appointments", novoAgendamento, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAgendamentos((prev) => [...prev, res.data.appointment]);
    } catch (error) {
      alert("Erro ao criar agendamento. Tente novamente.");
    }
  };

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      router.push("/client/login");
      return;
    }

    const fetchAgendamentos = async () => {
      try {
        const res = await api.get("/client/appointments", {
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
        <ClientSidebar />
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
                  Novo agendamento
                </button>
              </div>
            </div>

            <div className="w-full h-[1px] bg-gray-300 mb-4" />

            {/* Tabela */}
            <div className="flex-1 min-h-0 overflow-auto">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-left font-[Montserrat]">
                  {/* Renderiza o header apenas se houver agendamentos */}
                  {filteredAgendamentos.length > 0 && (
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
                  )}

                  <tbody>
                    {filteredAgendamentos.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="h-[400px] px-4">
                          <div className="flex flex-col items-center justify-center h-full">
                            <img
                              src="/images/20.png"
                              alt="Nada por aqui"
                              className="w-[200px] h-[200px] mb-4"
                            />
                            <span className="text-black font-semibold text-lg">
                              Nada por aqui ainda...
                            </span>
                          </div>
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
                                {(item.status === "pending" ||
                                  item.status === "confirmed") && (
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
                className="bg-white rounded-[5px] border border-gray-300 shadow-lg px-6 pt-6 pb-4 relative flex flex-col"
                style={{ width: "375px", height: "500px" }}
              >
                {/* Header */}
                <div className="flex justify-between items-center w-full">
                  <h2 className="text-lg font-[500]">Novo agendamento</h2>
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
                <div className="flex flex-col flex-1">
                  {/* Campo de data */}
                  <div className="mb-4 relative">
                    <label className="text-sm text-black">
                      Selecione uma <strong>data</strong> (Obrigatório)
                    </label>
                    <div className="w-full mt-1">
                      <div className="w-full h-[44px] border border-gray-300 rounded-md px-3 pr-10 flex items-center relative">
                        <input
                          value={
                            novaData
                              ? new Date(novaData).toLocaleDateString("pt-BR")
                              : ""
                          }
                          onFocus={() => setIsDateOpen(true)}
                          readOnly
                          placeholder="Selecione uma data"
                          className="w-full h-full text-sm font-[Montserrat] outline-none cursor-pointer"
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                          onClick={() => setIsDateOpen(true)}
                          aria-label="Abrir calendário"
                        >
                          <Image
                            src="/images/calendario 1.png"
                            alt="Abrir calendário"
                            width={18}
                            height={18}
                          />
                        </button>
                      </div>

                      {/* DatePicker flutuante */}
                      <div className="absolute z-50">
                        <DatePicker
                          selected={novaData}
                          onChange={(date: Date | null) => {
                            setNovaData(date);
                            setIsDateOpen(false);
                          }}
                          open={isDateOpen}
                          onClickOutside={() => setIsDateOpen(false)}
                          placeholderText="Selecione uma data"
                          dateFormat="dd/MM/yyyy"
                          calendarClassName="font-[Montserrat]"
                          customInput={<span />}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Campo de horário */}
                  <div className="mb-4">
                    <label className="text-sm text-black">
                      Selecione um <strong>horário</strong> (Obrigatório)
                    </label>
                    <div className="relative w-full mt-1">
                      <select
                        value={novoHorario}
                        onChange={(e) => setNovoHorario(e.target.value)}
                        className="w-full h-[44px] border border-gray-300 rounded-md pr-10 pl-3 text-sm font-normal appearance-none"
                      >
                        {Array.from({ length: 10 }, (_, i) => 9 + i).map(
                          (hora) => (
                            <option key={hora} value={`${hora}:00`}>
                              {hora}:00
                            </option>
                          ),
                        )}
                      </select>
                      <Image
                        src="/images/dez-horas 1.png"
                        alt="Ícone horário"
                        width={18}
                        height={18}
                        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      />
                    </div>
                  </div>

                  {/* Campo de sala */}
                  <div className="mb-4">
                    <label className="text-sm text-black">
                      Selecione uma <strong>Sala</strong> (Obrigatório)
                    </label>
                    <div className="relative w-full mt-1">
                      <select
                        value={novaSalaId}
                        onChange={(e) => setNovaSalaId(Number(e.target.value))}
                        className="w-full h-[44px] border border-gray-300 rounded-md pr-10 pl-3 text-sm font-normal appearance-none"
                      >
                        {Array.from({ length: 50 }, (_, i) => i + 1).map(
                          (id) => (
                            <option key={id} value={id}>
                              Sala {id}
                            </option>
                          ),
                        )}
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
                  <div className="-mx-6 mt-auto">
                    <div
                      className="w-full h-[1px] bg-[#D7D7D7]"
                      style={{
                        boxShadow: "0px -2px 8px rgba(0, 0, 0, 1)",
                      }}
                    ></div>
                  </div>
                  {/* Botão salvar centralizado */}
                  <div className="flex justify-center pt-2 pb-1">
                    <button
                      onClick={() => {
                        const dataStr = novaData
                          ? novaData.toISOString().split("T")[0]
                          : "";
                        const erro = validarAgendamento(
                          dataStr,
                          novoHorario,
                          novaSalaId,
                        );

                        if (erro) {
                          alert(erro);
                          return;
                        }

                        handleCreate({
                          data: dataStr,
                          horario: novoHorario,
                          salaId: novaSalaId,
                        });

                        setModalAberto(false);
                      }}
                      className="bg-black text-white rounded-[6px] hover:bg-gray-800"
                      style={{
                        width: "326px",
                        height: "44px",
                        paddingTop: "10px",
                        paddingBottom: "10px",
                      }}
                    >
                      Confirmar agendamento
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
