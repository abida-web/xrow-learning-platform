import { createUploadthing, UploadThingError } from 'uploadthing/server'
import type { FileRouter } from 'uploadthing/server'
import { auth } from '@/lib/auth' // your betterAuth instance
import { getRequestHeaders } from '@tanstack/react-start/server'

const f = createUploadthing()

async function requireAdminUploader() {
  const session = await auth.api.getSession({
    headers: await getRequestHeaders(),
  })

  if (!session) {
    throw new UploadThingError('You must be logged in to upload files')
  }

  if (session.user.role !== 'admin') {
    throw new UploadThingError('You are not allowed to upload files')
  }

  return { userId: session.user.id }
}

export const uploadRouter = {
  imageUploader: f({
    image: {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
  })
    .middleware(requireAdminUploader)
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Upload complete for userId:', metadata.userId)
      console.log('file url', file.ufsUrl)
      return { uploadedBy: metadata.userId, url: file.ufsUrl }
    }),

  videoUploader: f({ video: { maxFileSize: '64MB' } })
    .middleware(requireAdminUploader)
    .onUploadComplete(async ({ metadata, file }) => {
      return { url: file.ufsUrl, uploadedBy: metadata.userId }
    }),
} satisfies FileRouter

export type UploadRouter = typeof uploadRouter
