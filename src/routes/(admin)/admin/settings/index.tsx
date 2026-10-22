import { getPlatformSettings, saveSettings } from '#/db-actions/store-actions'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/(admin)/admin/settings/')({
  component: AdminSettingsPage,
})

const settingsQueryKey = ['platform-settings']

export default function AdminSettingsPage() {
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: settingsQueryKey,
    queryFn: () => getPlatformSettings(),
  })

  const [platformName, setPlatformName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (data) {
      setPlatformName(data.platformName)
      setDescription(data.description ?? '')
    }
  }, [data])

  const saveMutation = useMutation({
    mutationFn: () =>
      saveSettings({
        data: {
          platformName,
          platformDescription: description,
        },
      }),
    onSuccess: (settings) => {
      queryClient.setQueryData(settingsQueryKey, settings)
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your platform's general information.
        </p>
      </div>

      {isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Loading settings...
        </p>
      ) : isError ? (
        <div role="alert" className="space-y-2 text-sm text-destructive">
          <p>Could not load platform settings.</p>
          <button type="button" onClick={() => refetch()} className="underline">
            Try again
          </button>
        </div>
      ) : (
        <section className="max-w-2xl space-y-5 rounded-xl border p-6">
          <div>
            <h2 className="text-lg font-semibold">General Settings</h2>
            <p className="text-sm text-muted-foreground">
              Update the basic information displayed about your platform.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="platformName" className="text-sm font-medium">
              Platform name
            </label>
            <input
              id="platformName"
              required
              value={platformName}
              onChange={(event) => setPlatformName(event.target.value)}
              className="w-full rounded-md border bg-background px-3 py-2"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Platform description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="w-full rounded-md border bg-background px-3 py-2"
            />
          </div>

          <button
            type="button"
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || !platformName.trim()}
            className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
          {saveMutation.isError && (
            <p role="alert" className="text-sm text-destructive">
              Could not save platform settings: {saveMutation.error.message}
            </p>
          )}
          {saveMutation.isSuccess && (
            <p role="status" className="text-sm text-muted-foreground">
              Settings saved.
            </p>
          )}
        </section>
      )}
    </div>
  )
}
