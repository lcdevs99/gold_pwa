"use client";
import { useState, useEffect } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  validarEmail,
  validarSenha,
  validarRole,
} from "../../utils/client/validations";
import Cookies from "js-cookie";

export default function ClientLoginPage() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erros, setErros] = useState<{
    email?: string;
    senha?: string;
    geral?: string;
  }>({});
  const router = useRouter();

  const handleSenhaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputVal = e.target.value;

    if (mostrarSenha) {
      setSenha(inputVal);
      return;
    }

    const prev = senha;
    const prevLen = prev.length;
    const nextLen = inputVal.length;

    if (nextLen > prevLen) {
      const typedChar = inputVal[inputVal.length - 1];
      setSenha(prev + typedChar);
    } else if (nextLen < prevLen) {
      setSenha(prev.slice(0, -1));
    }
  };

  const handleLogin = async () => {
    const emailErro = validarEmail(email);
    const senhaErro = validarSenha(senha);

    if (emailErro || senhaErro) {
      setErros({ email: emailErro || "", senha: senhaErro || "" });
      return;
    }

    try {
      const res = await api.post("/auth/login", { email, senha });

      const roleErro = validarRole(res.data.user.role);
      if (roleErro) {
        setErros({ geral: roleErro });
        return;
      }

      localStorage.setItem("token", res.data.token);
      localStorage.setItem(
        "userName",
        `${res.data.user.nome} ${res.data.user.sobrenome}`,
      );
      Cookies.set("token", res.data.token, { expires: 7 });

      router.push("/client/appointment");
    } catch (err) {
      setErros({ geral: "Login inválido" });
    }
  };

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (res) => res,
      (err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          Cookies.remove("token");
          router.push("/client/login");
        }
        return Promise.reject(err);
      },
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col bg-background font-montserrat">
      {/* Header */}
      <header className="w-full bg-background px-16 py-6 flex justify-between items-center">
        <Image
          src="/images/Group.svg"
          alt="Logo Gold Cliente"
          width={50}
          height={50}
          priority
          className="ml-6"
        />
        <button
          onClick={() => router.push("/client/register")}
          className="bg-black text-white px-8 py-2 rounded-md hover:bg-gray-800 transition font-medium mr-6"
        >
          Cadastre-se
        </button>
      </header>
      <div className="w-full h-[1px] bg-gray-300"></div>

      {/* Conteúdo principal */}
      <div className="flex flex-col items-center justify-center flex-1 px-4">
        <h1 className="text-[28px] font-semibold text-center mt-8 mb-6 leading-[50px]">
          Entre na sua conta
        </h1>

        <div className="w-full max-w-[448px] bg-white p-8 rounded-lg shadow-md flex flex-col gap-6">
          {/* Campo de e-mail */}
          <div>
            <label className="block text-sm font-bold mb-1">
              E-mail <span className="font-normal">(Obrigatório)</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Insira seu e-mail"
              className="w-full px-4 py-2 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
            {erros.email && (
              <p className="text-red-500 text-sm mt-1">{erros.email}</p>
            )}
          </div>

          {/* Campo de senha aparece só após digitar o e-mail */}
          {email.length > 0 && (
            <div className="relative">
              <label className="block text-sm font-bold mb-1">
                Senha de acesso{" "}
                <span className="font-normal">(Obrigatório)</span>
              </label>
              <input
                type={mostrarSenha ? "text" : "text"}
                value={mostrarSenha ? senha : "*".repeat(senha.length)}
                onChange={handleSenhaChange}
                className="w-full px-4 py-2 pr-10 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300 tracking-widest text-[16px]"
                inputMode="text"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                className="absolute right-3 top-9"
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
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
          )}

          {/* Botão de login */}
          <button
            onClick={handleLogin}
            disabled={!(email && senha)}
            className={`w-full py-2 rounded-md transition font-medium 
              ${
                email && senha
                  ? "bg-black text-white hover:bg-gray-800"
                  : "bg-[#D5D5D5] text-white cursor-not-allowed"
              }`}
          >
            Acessar conta
          </button>

          {erros.geral && (
            <p className="text-red-500 text-sm mt-2 text-center">
              {erros.geral}
            </p>
          )}

          {/* Link para cadastro abaixo */}
          <div className="flex justify-between items-center mt-2 text-sm text-black">
            <span>Ainda não tem um cadastro?</span>
            <span
              className="ml-6 text-black font-semibold cursor-pointer underline"
              onClick={() => router.push("/client/register")}
            >
              Cadastre-se
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
