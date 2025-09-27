import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  return {
    // We hardcode this to `true` to make the app think we are logged in.
    isAuthenticated: true,
    // We hardcode this to `false` to prevent any loading screens.
    isLoading: false,
    // Provide a dummy user object in case any component needs it.
    user: {
      id: 'local-dev-user',
      name: 'Local Developer',
    },
  };
}
