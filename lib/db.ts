import { neon } from '@neondatabase/serverless'

// শুধু server-side code থেকে import করবেন
export const sql = neon(process.env.DATABASE_URL!)