import { createAccessControl } from 'better-auth/plugins/access'

export const statement = {
  course: ['create', 'read', 'update', 'delete', 'publish'],
  lesson: ['create', 'read', 'update', 'delete'],
  enrollment: ['create', 'read', 'update', 'delete'],
  user: ['read', 'update', 'ban', 'set-role'],
} as const

export const ac = createAccessControl(statement)

export const user = ac.newRole({
  course: ['read'],
  enrollment: ['read'],
  user: ['read', 'update'],
})

export const student = ac.newRole({
  course: ['read'],
  lesson: ['read'],
  enrollment: ['create', 'read', 'update', 'delete'], // self-service
  user: ['read', 'update'],
})

export const admin = ac.newRole({
  course: ['create', 'read', 'update', 'delete', 'publish'],
  lesson: ['create', 'read', 'update', 'delete'],
  enrollment: ['create', 'read', 'update', 'delete'],
  user: ['read', 'update', 'ban', 'set-role'],
})
