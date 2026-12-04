import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ScanSearch,
  Bot,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowRight,
  History as HistoryIcon,
  ImageOff,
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

function statusClass(status) {
  if (status === 'Recyclable') return 'bg-green-100 text-green-800'
  if (status === 'Non-recyclable') return 'bg-red-100 text-red-800'
  if (status === 'Depends on local recycling facilities') return 'bg-amber-100 text-amber-800'
  return 'bg-gray-100 text-gray-700'
}

export default function Dashboard() {
  const { user } = useAuth()
  const name = user?.user_metadata?.full_name || user?.email

  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([apiRequest('/api/scans/stats'), apiRequest('/api/scans')])
      .then(([statsData, scansData]) => {
        setStats(statsData.stats)
        setRecent(scansData.scans.slice(0, 4))
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const show = (value) => (loading ? '...' : error || !stats ? '–' : value)

  const cards = [
    { label: 'Total scans', value: show(stats?.total), icon: ScanSearch },
    { label: 'Recyclable items', value: show(stats?.recyclable), icon: CheckCircle2 },
    { label: 'Non-recyclable items', value: show(stats?.non_recyclable), icon: XCircle },
  ]

  const tipOfTheDay = tips[new Date().getDate() % tips.length]

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold text-green-900">Welcome, {name} 👋</h1>
      <p className="mt-2 text-gray-600">Here is your recycling overview.</p>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load your statistics: {error}
        </p>
      )}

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

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-green-100">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <card.icon size={20} />
            </span>
            <p className="mt-4 text-3xl font-bold text-green-900">{card.value}</p>
            <p className="mt-1 text-sm text-gray-600">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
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

          {!loading && recent.length === 0 && (
            <div className="mt-6 flex flex-col items-center py-8 text-center text-gray-500">
              <HistoryIcon size={36} className="text-green-200" />
              <p className="mt-3 text-sm">No scans yet. Scan your first item to see it here.</p>
            </div>
          )}

          {recent.length > 0 && (
            <ul className="mt-4 divide-y divide-green-50">
              {recent.map((scan) => (
                <li key={scan.id} className="flex items-center gap-4 py-3">
                  {scan.image_signed_url ? (
                    <img
                      src={scan.image_signed_url}
                      alt={scan.item_name}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                      <ImageOff size={18} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-green-900">{scan.item_name}</p>
                    <p className="text-xs text-gray-500">{scan.category}</p>
                  </div>
                  <span
                    className={`hidden rounded-full px-2.5 py-1 text-xs font-semibold sm:inline ${statusClass(scan.recyclable_status)}`}
                  >
                    {scan.recyclable_status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl bg-green-900 p-6 text-white">
          <Lightbulb size={28} className="text-green-300" />
          <h2 className="mt-4 text-lg font-semibold">Recycling tip</h2>
          <p className="mt-2 text-sm leading-relaxed text-green-100">{tipOfTheDay}</p>
        </div>
      </div>
    </DashboardLayout>
  )
}