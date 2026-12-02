import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ScanSearch,
  Bot,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowRight,
  History,
} from 'lucide-react'
import DashboardLayout from '../components/DashboardLayout'
import { useAuth } from '../hooks/useAuth'
import { apiRequest } from '../services/api'

const tips = [
  'Rinse food containers before recycling, because food residue can contaminate a batch.',
  'Never put batteries in normal trash. Take them to a battery collection point.',
  'Flatten cardboard boxes to save space in the recycling bin.',
  'Wet or greasy paper and cardboard often cannot be recycled.',
  'Choose reusable bags and bottles to cut waste before it starts.',
]

export default function Dashboard() {
  const { user } = useAuth()
  const name = user?.user_metadata?.full_name || user?.email
    // Temporary connection test: removed in Phase 9
  const [apiStatus, setApiStatus] = useState('Checking...')

  useEffect(() => {
    apiRequest('/api/me')
      .then((data) => setApiStatus(`Connected as ${data.email}`))
      .catch((err) => setApiStatus(`Failed: ${err.message}`))
  }, [])

  // Real numbers arrive in Phase 9. Until then we show a dash.
  const stats = [
    { label: 'Total scans', value: '–', icon: ScanSearch },
    { label: 'Recyclable items', value: '–', icon: CheckCircle2 },
    { label: 'Non-recyclable items', value: '–', icon: XCircle },
  ]

  // A new tip each day
  const tipOfTheDay = tips[new Date().getDate() % tips.length]

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold text-green-900">Welcome, {name} 👋</h1>
      <p className="mt-2 text-gray-600">Here is your recycling overview.</p>
      <p className="mt-2 inline-block rounded-lg bg-white px-3 py-1 text-xs text-gray-600 ring-1 ring-green-100">
        Backend: {apiStatus}
      </p>

      {/* Quick actions */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          to="/scanner"
          className="flex items-center justify-between rounded-2xl bg-green-600 p-6 text-white shadow-sm transition hover:bg-green-700"
        >
          <div>
            <p className="text-lg font-semibold">Scan a waste item</p>
            <p className="mt-1 text-sm text-green-100">Upload a photo to identify it</p>
          </div>
          <ScanSearch size={32} />
        </Link>

        <Link
          to="/assistant"
          className="flex items-center justify-between rounded-2xl bg-white p-6 shadow-sm ring-1 ring-green-100 transition hover:shadow-md"
        >
          <div>
            <p className="text-lg font-semibold text-green-900">Ask the AI assistant</p>
            <p className="mt-1 text-sm text-gray-600">Get answers on recycling</p>
          </div>
          <Bot size={32} className="text-green-600" />
        </Link>
      </div>

      {/* Statistics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-green-100">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <stat.icon size={20} />
            </span>
            <p className="mt-4 text-3xl font-bold text-green-900">{stat.value}</p>
            <p className="mt-1 text-sm text-gray-600">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Recent scans */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-green-100 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-green-900">Recent scans</h2>
            <Link
              to="/history"
              className="flex items-center gap-1 text-sm font-medium text-green-700 hover:underline"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <div className="mt-6 flex flex-col items-center py-8 text-center text-gray-500">
            <History size={36} className="text-green-200" />
            <p className="mt-3 text-sm">
              Your scan history will appear here once the scanner is ready.
            </p>
          </div>
        </div>

        {/* Tip */}
        <div className="rounded-2xl bg-green-900 p-6 text-white">
          <Lightbulb size={28} className="text-green-300" />
          <h2 className="mt-4 text-lg font-semibold">Recycling tip</h2>
          <p className="mt-2 text-sm leading-relaxed text-green-100">{tipOfTheDay}</p>
        </div>
      </div>
    </DashboardLayout>
  )
}