'use client';

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const subtitleMap: Record<string, string> = {
    Agendamentos: 'Acompanhe todos os agendamentos de clientes de forma simples',
    Clientes: 'Overview de todos os clientes',
    Logs: 'Acompanhe todas as Logs de clientes',
  };

  const subtitle = subtitleMap[title] || '';

  return (
    <header className="w-full bg-white border-b border-[#D7D7D7] px-6 pt-6 pb-3 font-montserrat">
      <h1 className="text-[28px] font-semibold leading-[100%] tracking-normal">
        {title}
      </h1>
      {subtitle && (
        <p className="text-sm font-normal text-black-600 mt-1">{subtitle}</p>
      )}
    </header>
  );
}