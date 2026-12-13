/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /** True when DATABASE_URL is set and the database opened successfully. */
    accountsEnabled: boolean;
    user: import('./server/auth').SessionUser | null;
  }
}
