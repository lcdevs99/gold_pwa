"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import api from "@/services/api";
import { validarEmail, validarSenha } from "../../utils/client/validations";
import Header from "@/components/client/header";
import ClientSidebar from "@/components/client/clientSidebar";
import Image from "next/image";

export default function ClientProfilePage() {
  const router = useRouter();

  const [form, setForm] = useState({
    nome: "",
    sobrenome: "",
    email: "",
    senha: "",
    cep: "",
    endereco: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    estado: "",
  });

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erros, setErros] = useState<{
    geral?: string;
    email?: string | null;
    senha?: string | null;
  }>({});

  useEffect(() => {
    const token = Cookies.get("token");

    if (!token) {
      router.push("/client/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        console.log("Iniciando requisição de perfil...");
        const res = await api.get("/client/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setForm(res.data.user);
      } catch (err: any) {

        if (err.response?.status === 401) {
          router.push("/client/login");
        }
      }
    };

    fetchProfile();
  }, [router]);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === "email") {
      setErros((prev) => ({ ...prev, email: validarEmail(value) }));
    }

    if (name === "cep") {
      const cepLimpo = value.replace(/\D/g, "");
      if (cepLimpo.length === 8) {
        try {
          const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
          const data = await res.json();
          if (!data.erro) {
            setForm((prev) => ({
              ...prev,
              endereco: data.logradouro,
              bairro: data.bairro,
              cidade: data.localidade,
              estado: data.uf,
              cep: cepLimpo,
            }));
          }
        } catch (err) {
          console.error("Erro ao buscar CEP", err);
        }
      }
    }
  };

  const handleSenhaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputVal = e.target.value;

    if (mostrarSenha) {
      setForm({ ...form, senha: inputVal });
      setErros((prev) => ({ ...prev, senha: validarSenha(inputVal) }));
      return;
    }

    const prev = form.senha;
    const prevLen = prev.length;
    const nextLen = inputVal.length;

    if (nextLen > prevLen) {
      const typedChar = inputVal[inputVal.length - 1];
      const novaSenha = prev + typedChar;
      setForm({ ...form, senha: novaSenha });
      setErros((prev) => ({ ...prev, senha: validarSenha(novaSenha) }));
    } else if (nextLen < prevLen) {
      const novaSenha = prev.slice(0, -1);
      setForm({ ...form, senha: novaSenha });
      setErros((prev) => ({ ...prev, senha: validarSenha(novaSenha) }));
    }
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("accessToken");
      await api.put("/client/profile", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Perfil atualizado com sucesso!");
    } catch (err) {
      setErros({ geral: "Erro ao atualizar perfil." });
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Sidebar */}
      <div className="flex-shrink-0">
        <ClientSidebar />
      </div>

      {/* Área principal */}
      <div className="flex flex-col flex-1 min-w-0">
        <Header title="Minha conta" />

        <div className="flex-1 flex flex-col items-center px-4 mt-8 mb-12">
          {/* Card com borda */}
          <div className="w-full max-w-[448px] bg-white p-8 rounded-lg shadow-md flex flex-col gap-4 border border-[#D7D7D7]">
            {/* Nome e Sobrenome */}
            <div className="flex gap-4">
              <div className="w-1/2">
                <label className="block text-sm font-bold mb-1">Nome</label>
                <input
                  type="text"
                  name="nome"
                  value={form.nome}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
                />
              </div>
              <div className="w-1/2">
                <label className="block text-sm font-bold mb-1">
                  Sobrenome
                </label>
                <input
                  type="text"
                  name="sobrenome"
                  value={form.sobrenome}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-bold mb-1">E-mail</label>
              <input
                type="text"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
              />
              {erros.email && (
                <p className="text-red-500 text-sm mt-1">{erros.email}</p>
              )}
            </div>

            {/* Senha */}
            <div className="relative">
              <label className="block text-sm font-bold mb-1">
                Senha de acesso
              </label>
              <input
                type={mostrarSenha ? "text" : "text"}
                value={
                  mostrarSenha ? form.senha : "*".repeat(form.senha.length)
                }
                onChange={handleSenhaChange}
                className="w-full px-4 py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300 tracking-widest text-[16px]"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                className="absolute right-3 top-9"
              >
                <Image
                  src="/images/eye-slash.png"
                  alt="Mostrar/ocultar senha"
                  width={20}
                  height={20}
                />
              </button>
              {erros.senha && (
                <p className="text-red-500 text-sm mt-1">{erros.senha}</p>
              )}
            </div>

            {/* CEP + Endereço */}
            <div>
              <label className="block text-sm font-bold mb-1">CEP</label>
              <input
                type="text"
                name="cep"
                value={form.cep}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
              />
            </div>

            {form.cep.length > 0 && (
              <>
                {[
                  { label: "Endereço", name: "endereco" },
                  { label: "Número", name: "numero" },
                  { label: "Complemento", name: "complemento" },
                  { label: "Bairro", name: "bairro" },
                  { label: "Cidade", name: "cidade" },
                  { label: "Estado", name: "estado" },
                ].map(({ label, name }) => (
                  <div key={name}>
                    <label className="block text-sm font-bold mb-1">
                      {label}
                    </label>
                    <input
                      type="text"
                      name={name}
                      value={form[name as keyof typeof form]}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-300"
                    />
                  </div>
                ))}
              </>
            )}

            {/* Botão de salvar */}
            <button
              onClick={handleSubmit}
              className="w-full py-2 rounded-md transition font-medium mt-4 bg-black text-white hover:bg-gray-800"
            >
              Salvar
            </button>

            {erros.geral && (
              <p className="text-red-500 text-sm mt-2 text-center">
                {erros.geral}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
