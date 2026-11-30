import { useState } from 'react';
import { Eye, EyeOff, LogIn, ShieldCheck, WifiOff, Layers, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Field, Input } from '../components/ui';
import { Logo } from '../components/Logo';

function PasswordInput({ value, onChange, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 hover:text-slate-600"
        aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

const BLANK = { full_name: '', username: '', password: '', confirm: '' };

export default function LoginPage() {
  const { login, register, info } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState(BLANK);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isRegister = mode === 'register' && info.allow_registration;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setForm((f) => ({ ...BLANK, username: f.username }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (isRegister && form.password !== form.confirm) {
      setError('Konfirmasi password tidak sama.');
      return;
    }
    setLoading(true);
    try {
      if (isRegister) {
        await register({ username: form.username, full_name: form.full_name, password: form.password });
      } else {
        await login(form.username, form.password);
      }
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full">
      <div className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-navy-950 p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute -right-40 -bottom-40 size-[520px] rounded-full bg-sky-400/10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-sky-400/5"
          aria-hidden="true"
        />
        <Logo name={info.app_name} />
        <div className="relative max-w-md">
          <h1 className="text-3xl leading-tight font-semibold">
            Satu aplikasi untuk seluruh arsip perusahaan yang tertata.
          </h1>
          <p className="mt-4 text-navy-200">
            Simpan, klasifikasikan, cari, dan laporkan dokumen keuangan, perusahaan, dan karyawan langsung dari komputer ini.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-navy-100">
            <li className="flex items-center gap-3">
              <WifiOff className="size-4 text-sky-300" /> Berjalan sepenuhnya tanpa internet
            </li>
            <li className="flex items-center gap-3">
              <Layers className="size-4 text-sky-300" /> Terstruktur: Keuangan, Data Perusahaan, Data Karyawan
            </li>
            <li className="flex items-center gap-3">
              <ShieldCheck className="size-4 text-sky-300" /> Data tersimpan lokal dengan backup & restore
            </li>
          </ul>
        </div>
        <div className="relative text-xs text-navy-300">
          {info.company_name} {info.version && `· Versi ${info.version}`}
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-white p-8">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo name={info.app_name} dark />
          </div>
          <h2 className="text-2xl font-semibold text-slate-900">{isRegister ? 'Daftar Akun' : 'Masuk'}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {isRegister
              ? 'Buat akun baru untuk mulai mengelola arsip. Akun baru berperan sebagai Operator.'
              : 'Masuk dengan username dan password akun Anda.'}
          </p>

          <div className="mt-8 space-y-4">
            {isRegister && (
              <Field label="Nama lengkap">
                <Input
                  autoFocus
                  value={form.full_name}
                  onChange={set('full_name')}
                  autoComplete="name"
                  maxLength={100}
                  placeholder="Nama sesuai identitas"
                />
              </Field>
            )}
            <Field label="Username" hint={isRegister ? '3–32 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.' : undefined}>
              <Input
                autoFocus={!isRegister}
                value={form.username}
                onChange={set('username')}
                autoComplete="username"
                maxLength={32}
                placeholder={isRegister ? 'Pilih username' : 'Masukkan username'}
              />
            </Field>
            <Field label="Password" hint={isRegister ? 'Minimal 6 karakter.' : undefined}>
              <PasswordInput
                value={form.password}
                onChange={set('password')}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder={isRegister ? 'Buat password' : 'Masukkan password'}
              />
            </Field>
            {isRegister && (
              <Field label="Ulangi password">
                <PasswordInput
                  value={form.confirm}
                  onChange={set('confirm')}
                  autoComplete="new-password"
                  placeholder="Ketik ulang password"
                />
              </Field>
            )}
          </div>

          {error && <div className="mt-4 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</div>}

          <Button
            type="submit"
            className="mt-6 w-full justify-center"
            loading={loading}
            icon={isRegister ? UserPlus : LogIn}
          >
            {isRegister ? 'Daftar & Masuk' : 'Masuk'}
          </Button>

          {info.allow_registration ? (
            <p className="mt-6 text-center text-sm text-slate-500">
              {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
              <button
                type="button"
                onClick={() => switchMode(isRegister ? 'login' : 'register')}
                className="font-medium text-navy-700 hover:text-navy-900 hover:underline"
              >
                {isRegister ? 'Masuk' : 'Daftar akun baru'}
              </button>
            </p>
          ) : (
            <p className="mt-6 text-center text-sm text-slate-500">Belum punya akun? Hubungi administrator perusahaan.</p>
          )}
        </form>
      </div>
    </div>
  );
}
