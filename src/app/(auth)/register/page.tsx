// src/app/(auth)/register/page.tsx

"use client";

import React from "react";

const RegisterPage: React.FC = () => {
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-lg">
        <h1 className="mb-4 text-2xl font-semibold text-center">Kayıt Ol</h1>
        <p className="mb-6 text-sm text-slate-300 text-center">
          Buraya kendi kayıt formunu sonra yerleştirebilirsin. Şimdilik bu sadece
          build&apos;in geçmesi için basit bir placeholder.
        </p>

        <form className="space-y-4">
          <div>
            <label className="block text-sm mb-1">E-posta</label>
            <input
              type="email"
              className="w-full rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="ornek@mail.com"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Şifre</label>
            <input
              type="password"
              className="w-full rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="mt-2 w-full rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 transition"
          >
            Kayıt Ol
          </button>
        </form>
      </div>
    </main>
  );
};

export default RegisterPage;
