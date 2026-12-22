// Canonical repository boundary: ONLY files inside src/lib/repositories/*
// should import Drizzle / DB queries, keeping route handlers and UI clean.

export { getDb, getPool, schema } from "@/lib/db";
