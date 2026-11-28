import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="border-t border-green-100 bg-green-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-600">
            An AI-powered recycling information platform that helps people
            identify waste and dispose of it responsibly.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-green-900">Explore</h4>
          <ul className="mt-4 space-y-2 text-sm text-gray-600">
            <li><a href="#about" className="hover:text-green-700">About</a></li>
            <li><a href="#how-it-works" className="hover:text-green-700">How It Works</a></li>
            <li><a href="#features" className="hover:text-green-700">Features</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-green-900">Please note</h4>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Recycling rules differ between cities and countries. Always check
            with your local waste authority before disposing of an item.
          </p>
        </div>
      </div>

      <div className="border-t border-green-100 py-5 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} RecycleX. Built for a greener planet.
      </div>
    </footer>
  )
}