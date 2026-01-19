"use client";
import { useState, useEffect } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  validarEmail,
  validarSenha,
  validarRole,
} from "../../utils/admin/validations";
import Cookies from "js-cookie";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("admin@system.com");
  const [senha, setSenha] = useState("Admin@123");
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
      router.push("/admin/appointment");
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
          router.push("/admin/login");
        }
        return Promise.reject(err);
      },
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 font-montserrat">
      <Image
        src="/images/Group.svg"
        alt="Logo Gold Admin"
        width={100}
        height={100}
        priority
      />
      <h1 className="text-[28px] font-semibold text-center mt-4 mb-6 leading-[50px]">
        Login Admin
      </h1>

      <div className="w-full max-w-[448px] bg-white p-8 rounded-lg shadow-md flex flex-col gap-6">
        <div>
          <label className="block text-sm font-bold mb-1">
            E-mail <span className="font-normal">(Obrigatório)</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300"
          />
          {erros.email && (
            <p className="text-red-500 text-sm mt-1">{erros.email}</p>
          )}
        </div>

        <div className="relative">
          <label className="block text-sm font-bold mb-1">
            Senha de acesso <span className="font-normal">(Obrigatório)</span>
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

        <button
          onClick={handleLogin}
          className="w-full bg-black text-white py-2 rounded-md hover:bg-gray-800 transition font-medium"
        >
          Acessar conta
        </button>

        {erros.geral && (
          <p className="text-red-500 text-sm mt-2 text-center">{erros.geral}</p>
        )}
      </div>
    </div>
  );
}
