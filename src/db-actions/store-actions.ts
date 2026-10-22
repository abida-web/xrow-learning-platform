import { createServerFn } from '@tanstack/react-start'
import z from 'zod'
import { db } from '#/db/index'
import { eq } from 'drizzle-orm'
import { platformSettings } from '#/db/schema'
import { requireAdmin } from '#/lib/require-admin'

const saveSettingsSchema = z.object({
  platformName: z.string().trim().min(1),
  platformDescription: z.string().trim(),
})

export const saveSettings = createServerFn({ method: 'POST' })
  .validator(saveSettingsSchema)
  .handler(async ({ data }) => {
    await requireAdmin('edit platform settings')

    const existing = await db.query.platformSettings.findFirst()
    if (existing) {
      const [updated] = await db
        .update(platformSettings)
        .set({
          platformName: data.platformName,
          description: data.platformDescription,
        })
        .where(eq(platformSettings.id, existing.id))
        .returning()

      return updated
    }

    const [created] = await db
      .insert(platformSettings)
      .values({
        platformName: data.platformName,
        description: data.platformDescription,
      })
      .returning()

    return created
  })

export const getPlatformSettings = createServerFn({ method: 'GET' }).handler(
  async () => {
    await requireAdmin('view platform settings')
    return db.query.platformSettings.findFirst()
  },
)
