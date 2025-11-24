import React from 'react';

export const DashboardPage: React.FC = () => {
  // Este é o conteúdo de '<div class="p-6 lg:p-10 flex-1">' do seu HTML
  return (
    <div className="p-6 lg:p-10">
      {/* PageHeading */}
      <div className="flex flex-wrap justify-between gap-4 items-center">
        <div className="flex min-w-72 flex-col">
          <h1 className="text-slate-900 dark:text-white text-4xl font-black leading-tight tracking-[-0.033em]">
            Dashboard
          </h1>
          <p className="text-slate-500 dark:text-primary/60 text-base font-normal leading-normal mt-1">
            Welcome back, here is your performance summary.
          </p>
        </div>
        {/* Chips / Date Range Selector */}
        <div className="flex gap-2 p-1 bg-slate-200 dark:bg-white/10 rounded-lg">
          <button className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-md bg-white dark:bg-background-dark px-4">
            <p className="text-slate-800 dark:text-white text-sm font-medium leading-normal">
              Today
            </p>
          </button>
          <button className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-md px-4">
            <p className="text-slate-500 dark:text-slate-300 text-sm font-medium leading-normal">
              Last 7 Days
            </p>
          </button>
          <button className="flex h-8 shrink-0 items-center justify-center gap-x-2 rounded-md px-4">
            <p className="text-slate-500 dark:text-slate-300 text-sm font-medium leading-normal">
              Last 30 Days
            </p>
          </button>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
          <p className="text-slate-600 dark:text-slate-300 text-base font-medium">
            Total Conversations Today
          </p>
          <p className="text-slate-900 dark:text-white tracking-light text-2xl font-bold">
            124
          </p>
          <p className="text-green-500 dark:text-green-400 text-sm font-medium">
            +15.2%
          </p>
        </div>
        <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
          <p className="text-slate-600 dark:text-slate-300 text-base font-medium">
            New Contacts Added
          </p>
          <p className="text-slate-900 dark:text-white tracking-light text-2xl font-bold">
            32
          </p>
          <p className="text-green-500 dark:text-green-400 text-sm font-medium">
            +8.1%
          </p>
        </div>
        <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
          <p className="text-slate-600 dark:text-slate-300 text-base font-medium">
            Unassigned Chats
          </p>
          <p className="text-slate-900 dark:text-white tracking-light text-2xl font-bold">
            8
          </p>
          <p className="text-red-500 dark:text-red-400 text-sm font-medium">
            -5.0%
          </p>
        </div>
        <div className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
          <p className="text-slate-600 dark:text-slate-300 text-base font-medium">
            Avg. Response Time
          </p>
          <p className="text-slate-900 dark:text-white tracking-light text-2xl font-bold">
            2m 15s
          </p>
          <p className="text-green-500 dark:text-green-400 text-sm font-medium">
            -1.5%
          </p>
        </div>
      </div>
      
      {/* Charts (Placeholder) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 p-6 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl">
          <h3 className="text-slate-800 dark:text-white text-lg font-semibold">
            Conversation Volume
          </h3>
          <div className="mt-4 h-72 flex items-center justify-center text-slate-400">
            (Placeholder para o Gráfico de Barras)
          </div>
        </div>
        <div className="p-6 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl">
          <h3 className="text-slate-800 dark:text-white text-lg font-semibold">
            Lead Status Breakdown
          </h3>
          <div className="mt-4 h-72 flex items-center justify-center text-slate-400">
            (Placeholder para o Gráfico de Pizza)
          </div>
        </div>
      </div>
      
      {/* Recent Activity Table (Placeholder) */}
      <div className="mt-6 p-6 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl">
         <h3 className="text-slate-800 dark:text-white text-lg font-semibold">
           Latest Messages
         </h3>
         <div className="mt-4 h-48 flex items-center justify-center text-slate-400">
            (Placeholder para a Tabela de Mensagens Recentes)
         </div>
      </div>
    </div>
  );
};