import { createUploadthing, UploadThingError } from 'uploadthing/server'
import type { FileRouter } from 'uploadthing/server'
import { auth } from '@/lib/auth' // your betterAuth instance
import { getRequestHeaders } from '@tanstack/react-start/server'

const f = createUploadthing()

export const uploadRouter = {
  imageUploader: f({
    image: {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
  })
    .middleware(async () => {
      // Better Auth: use auth.api.getSession with headers — NOT authClient
      const session = await auth.api.getSession({
        headers: await getRequestHeaders(),
      })

      // Throw to block unauthenticated uploads before file is stored
      if (!session) {
        throw new UploadThingError('You must be logged in to upload files')
      }

      // Whatever is returned here is available as `metadata` in onUploadComplete
      return { userId: session.user.id }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Upload complete for userId:', metadata.userId)
      console.log('file url', file.ufsUrl)
      return { uploadedBy: metadata.userId, url: file.ufsUrl }
    }),

  videoUploader: f({ video: { maxFileSize: '64MB' } })
    .middleware(async () => {
      const session = await auth.api.getSession({
        headers: await getRequestHeaders(),
      })

      if (!session) {
        throw new UploadThingError('You must be logged in to upload files')
      }

      return { userId: session.user.id }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.ufsUrl, uploadedBy: metadata.userId }
    }),
} satisfies FileRouter

export type UploadRouter = typeof uploadRouter
