'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import api from '@/services/api';
import { validarEmail, validarSenha } from '../../utils/client/validations';
import { tw } from 'twind';


export default function ClientRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    nome: '',
    sobrenome: '',
    email: '',
    senha: '',
    cep: '',
    endereco: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
  });

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erros, setErros] = useState<{ geral?: string; email?: string | null; senha?: string | null }>({});

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (name === 'email') {
      setErros((prev) => ({ ...prev, email: validarEmail(value) }));
    }

    if (name === 'cep') {
      const cepLimpo = value.replace(/\D/g, '');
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
          console.error('Erro ao buscar CEP', err);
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
    const camposObrigatorios = [
      'nome', 'sobrenome', 'email', 'senha', 'cep',
      'endereco', 'numero', 'bairro', 'cidade', 'estado'
    ];

    const camposFaltando = camposObrigatorios.filter(campo => !form[campo as keyof typeof form]);

    if (camposFaltando.length > 0) {
      setErros({ geral: 'Preencha todos os campos obrigatórios.' });
      return;
    }

    const emailErro = validarEmail(form.email);
    const senhaErro = validarSenha(form.senha);

    if (emailErro || senhaErro) {
      setErros({ email: emailErro, senha: senhaErro });
      return;
    }

    try {
      await api.post('/auth/register', {
        ...form,
        role: 'client',
        status: 'active',
        dataCadastro: new Date(),
        permissoes: [],
      });

      router.push('/client/login');
    } catch (err) {
      setErros({ geral: 'Erro ao cadastrar. Tente novamente.' });
    }
  };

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
          onClick={() => router.push('/client/login')}
          className="bg-black text-white px-8 py-2 rounded-md hover:bg-gray-800 transition font-medium mr-6"
        >
          Login
        </button>
      </header>
      <div className="w-full h-[1px] bg-gray-300"></div>

      {/* Conteúdo */}
      <div className="flex flex-col items-center justify-center flex-1 px-4">
        <h1 className="text-[28px] font-semibold text-center mt-8 mb-6 leading-[50px]">
          Cadastre-se
        </h1>

        <div className="w-full max-w-[448px] bg-white p-8 rounded-lg shadow-md flex flex-col gap-4">
          {/* Nome e Sobrenome lado a lado */}
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block text-sm font-bold mb-1">
                Nome <span className="font-normal">(Obrigatório)</span>
              </label>
              <input
                type="text"
                name="nome"
                value={form.nome}
                onChange={handleChange}
                placeholder="ex.: Jose"
                className="w-full px-4 py-2 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300"
              />
            </div>
            <div className="w-1/2">
              <label className="block text-sm font-bold mb-1">
                Sobrenome <span className="font-normal">(Obrigatório)</span>
              </label>
              <input
                type="text"
                name="sobrenome"
                value={form.sobrenome}
                onChange={handleChange}
                placeholder="ex.: Lima"
                className="w-full px-4 py-2 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-bold mb-1">
              E-mail <span className="font-normal">(Obrigatório)</span>
            </label>
            <input
              type="text"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Insira seu e-mail"
              className="w-full px-4 py-2 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
            {erros.email && (
              <p className="text-red-500 text-sm mt-1">{erros.email}</p>
            )}
          </div>

          {/* Senha */}
          <div className="relative">
            <label className="block text-sm font-bold mb-1">
              Senha de acesso <span className="font-normal">(Obrigatório)</span>
            </label>
            <input
              type={mostrarSenha ? 'text' : 'text'}
              value={mostrarSenha ? form.senha : '*'.repeat(form.senha.length)}
              onChange={handleSenhaChange}
              className="w-full px-4 py-2 pr-10 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300 tracking-widest text-[16px]"
              inputMode="text"
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setMostrarSenha(!mostrarSenha)}
              className="absolute right-3 top-9"
              aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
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

          {/* CEP */}
          <div>
            <label className="block text-sm font-bold mb-1">
              CEP <span className="font-normal">(Obrigatório)</span>
            </label>
            <input
              type="text"
              name="cep"
              value={form.cep}
              onChange={handleChange}
              placeholder="Insira seu CEP"
              className="w-full px-4 py-2 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300"
            />
          </div>

          {/* Campos de endereço */}
          {form.cep.length > 0 && (
            <>

              {[
  { label: 'Endereço', name: 'endereco', placeholder: 'Rua, Avenida...' },
  { label: 'Número', name: 'numero', placeholder: 'Número da residência' },
  { label: 'Complemento', name: 'complemento', placeholder: 'Opcional' },
  { label: 'Bairro', name: 'bairro', placeholder: 'Nome do bairro' },
  { label: 'Cidade', name: 'cidade', placeholder: 'Nome da cidade' },
  { label: 'Estado', name: 'estado', placeholder: 'UF' },
].map(({ label, name, placeholder }) => (
  <div key={name}>
    <label className="block text-sm font-bold mb-1">{label}</label>
    <input
      type="text"
      name={name}
      value={form[name as keyof typeof form]}
      onChange={handleChange}
      placeholder={placeholder}
      className={tw`
        w-full px-4 py-2 border rounded-md font-normal focus:outline-none focus:ring-2 focus:ring-gray-300
        ${name !== 'complemento'
          ? '[:-webkit-autofill]:bg-[#F0F0F0] :-webkit-autofill:border-[#D7D7D7]'
          : ''}
      `}
    />
  </div>
))}


            </>
          )}

          <button
            onClick={handleSubmit}
            disabled={form.cep.length === 0} 
            className={`w-full py-2 rounded-md transition font-medium mt-4
              ${form.cep.length > 0
                ? "bg-black text-white hover:bg-gray-800"
                : "bg-[#D5D5D5] text-white cursor-not-allowed"}`}
          >
            Cadastrar-se
          </button>

          {erros.geral && (
            <p className="text-red-500 text-sm mt-2 text-center">{erros.geral}</p>
          )}
        </div>
      </div>
    </div>
  );
}