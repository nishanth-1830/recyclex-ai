import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Upload,
  Sparkles,
  ClipboardCheck,
  ScanSearch,
  Bot,
  History,
  ShieldCheck,
  LayoutDashboard,
  Leaf,
  Droplets,
  Recycle,
  Check,
  Info,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const steps = [
  {
    icon: Upload,
    title: 'Upload a photo',
    text: 'Take a picture of any waste item and upload it from your computer.',
  },
  {
    icon: Sparkles,
    title: 'AI analyzes it',
    text: 'Our AI looks at the image to identify the item, its material and its category.',
  },
  {
    icon: ClipboardCheck,
    title: 'Get clear guidance',
    text: 'Receive recycling and disposal instructions, plus eco-friendly suggestions.',
  },
]

const features = [
  {
    icon: ScanSearch,
    title: 'AI Waste Scanner',
    text: 'Identify the item, material and category from a single photo.',
  },
  {
    icon: Bot,
    title: 'Recycling Assistant',
    text: 'Ask questions about recycling and get simple, practical answers.',
  },
  {
    icon: History,
    title: 'Scan History',
    text: 'Look back at everything you have scanned, anytime.',
  },
  {
    icon: LayoutDashboard,
    title: 'Personal Dashboard',
    text: 'See your scanning statistics and recycling tips in one place.',
  },
  {
    icon: ShieldCheck,
    title: 'Private and Secure',
    text: 'Your account and your scans are visible only to you.',
  },
  {
    icon: Leaf,
    title: 'Honest Results',
    text: 'If an image is unclear, we ask for a better one instead of guessing.',
  },
]

const awareness = [
  {
    icon: Recycle,
    title: 'Sort correctly',
    text: 'Wrong items in the recycling bin can contaminate a whole batch of good material.',
  },
  {
    icon: Droplets,
    title: 'Keep it clean',
    text: 'Food and liquid residue can make otherwise recyclable items unusable.',
  },
  {
    icon: Leaf,
    title: 'Reduce and reuse first',
    text: 'The best waste is the waste that is never created in the first place.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* ---------- HERO ---------- */}
      <section id="home" className="bg-green-50">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-green-700 shadow-sm ring-1 ring-green-100">
              <Leaf size={16} /> AI-powered recycling guide
            </span>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-green-900 md:text-6xl">
              Give Waste a Second Life.
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-gray-600">
              Identify waste, discover recycling possibilities and make smarter
              environmental choices with AI-powered waste analysis.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-green-700"
              >
                Start Scanning <ArrowRight size={18} />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center rounded-xl border border-green-200 bg-white px-6 py-3 font-semibold text-green-800 transition hover:bg-green-100"
              >
                Explore How It Works
              </a>
            </div>
          </div>

          {/* Illustration card: an example of what a result looks like */}
          <div className="animate-fade-up">
            <div className="rounded-3xl bg-white p-6 shadow-lg ring-1 ring-green-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Example result
              </p>
              <div className="mt-4 flex items-center justify-between">
                <h3 className="text-xl font-bold text-green-900">
                  Plastic Water Bottle
                </h3>
                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  Plastic
                </span>
              </div>

              <ul className="mt-5 space-y-3 text-sm text-gray-600">
                <li className="flex gap-3">
                  <Check size={18} className="mt-0.5 shrink-0 text-green-600" />
                  Often recyclable where local facilities accept it
                </li>
                <li className="flex gap-3">
                  <Check size={18} className="mt-0.5 shrink-0 text-green-600" />
                  Empty and rinse the bottle before recycling
                </li>
                <li className="flex gap-3">
                  <Check size={18} className="mt-0.5 shrink-0 text-green-600" />
                  Reusable bottles reduce plastic waste further
                </li>
              </ul>

              <div className="mt-5 flex items-start gap-2 rounded-xl bg-green-50 p-3 text-xs text-green-800">
                <Info size={16} className="mt-0.5 shrink-0" />
                This is a sample for illustration. Real results come from your
                own photos.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- ABOUT ---------- */}
      <section id="about" className="py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-600">
            About RecycleX
          </p>
          <h2 className="mt-3 text-3xl font-bold text-green-900 md:text-4xl">
            Recycling should not be confusing
          </h2>
          <p className="mt-5 leading-relaxed text-gray-600">
            Many people want to recycle but are not sure which bin an item
            belongs in. RecycleX uses AI to identify waste from a photo and
            explains what to do with it in simple language. When the answer
            depends on your local recycling facilities, we tell you honestly.
          </p>
        </div>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section id="how-it-works" className="bg-green-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-green-600">
              How It Works
            </p>
            <h2 className="mt-3 text-3xl font-bold text-green-900 md:text-4xl">
              Three simple steps
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="rounded-2xl bg-white p-7 shadow-sm ring-1 ring-green-100"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-700">
                    <step.icon size={24} />
                  </span>
                  <span className="text-3xl font-bold text-green-100">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-green-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FEATURES ---------- */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-green-600">
              Features
            </p>
            <h2 className="mt-3 text-3xl font-bold text-green-900 md:text-4xl">
              Everything you need to recycle better
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-green-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <feature.icon size={24} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-green-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {feature.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- ENVIRONMENTAL AWARENESS ---------- */}
      <section className="bg-green-900 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white md:text-4xl">
              Small habits, big impact
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-green-100">
              Responsible disposal protects our water, soil and air. Here are
              three habits that make a real difference.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {awareness.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-green-800 p-7 ring-1 ring-green-700"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-700 text-green-100">
                  <item.icon size={24} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-green-100">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FINAL CALL TO ACTION ---------- */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-bold text-green-900 md:text-4xl">
            Ready to scan your first item?
          </h2>
          <p className="mt-4 text-gray-600">
            Create a free account and start making smarter recycling choices.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-green-600 px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-green-700"
          >
            Start Scanning <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}