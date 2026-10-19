import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(admin)/admin/settings/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/(admin)/admin/settings/"!</div>
}
