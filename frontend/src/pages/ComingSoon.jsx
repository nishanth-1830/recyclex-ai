import DashboardLayout from '../components/DashboardLayout'

export default function ComingSoon({ title }) {
  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold text-green-900">{title}</h1>
      <p className="mt-3 text-gray-600">This feature will be built in a later phase.</p>
    </DashboardLayout>
  )
}