import Logo from './Logo'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-green-50 px-6 py-12">
      <Logo />
      <div className="mt-8 w-full max-w-md rounded-3xl bg-white p-8 shadow-lg ring-1 ring-green-100">
        <h1 className="text-2xl font-bold text-green-900">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-gray-600">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}