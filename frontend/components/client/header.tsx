'use client';

const subtitleMap = {
  Agendamentos: 'Acompanhe todos os seus agendamentos de forma simples',
  Logs: 'Acompanhe todos as suas Logs',
  'Minha conta': 'Ajuste informações da sua conta de forma simples',
} as const;

type TitleKey = keyof typeof subtitleMap;

interface HeaderProps {
  title: TitleKey;
}

export default function Header({ title }: HeaderProps) {
  const subtitle = subtitleMap[title];

  return (
    <header className="w-full bg-white border-b border-[#D7D7D7] px-6 pt-6 pb-3 font-montserrat">
      <h1 className="text-[28px] font-semibold leading-[100%] tracking-normal">
        {title}
      </h1>
      <p className="text-sm font-normal text-gray-600 mt-1">{subtitle}</p>
    </header>
  );
}