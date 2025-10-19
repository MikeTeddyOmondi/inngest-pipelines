import { createAuthClient } from "better-auth/client";
import { writable } from "svelte/store";
import { browser } from '$app/environment';
import { goto } from '$app/navigation';

export const authClient = createAuthClient({
  baseURL: "http://localhost:5173", // Your app's base URL
});

// Svelte stores for auth state
export const session = writable<any>(null);
export const isLoading = writable(true);

// Auth helper functions
export const auth = {
  signIn: async (email: string, password: string, redirectTo?: string) => {
    const result = await authClient.signIn.email({
      email,
      password,
    });
    if (result.data?.user) {
      session.set(result.data);
      // Redirect after successful login
      if (browser) {
        const redirect = redirectTo || '/dashboard';
        await goto(redirect);
      }
    }
    return result;
  },

  signUp: async (email: string, password: string, name: string) => {
    const result = await authClient.signUp.email({
      email,
      password,
      name,
    });
    if (result.data?.user) {
      session.set(result.data);
      // Redirect to dashboard after successful signup
      if (browser) {
        await goto('/dashboard');
      }
    }
    return result;
  },

  signOut: async () => {
    await authClient.signOut();
    session.set(null);
    // Redirect to login
    if (browser) {
      await goto('/auth/login');
    }
  },

  getSession: async () => {
    try {
      const result = await authClient.getSession();
      session.set(result.data || null);
      return result.data || null;
    } catch (error) {
      console.error("Error getting session:", error);
      session.set(null);
      return null;
    } finally {
      isLoading.set(false);
    }
  },

  // Social auth methods
  signInWithGithub: () => {
    return authClient.signIn.social({
      provider: "github",
    });
  },

  signInWithGoogle: () => {
    return authClient.signIn.social({
      provider: "google",
    });
  },
};

// Initialize session on load
if (browser) {
  auth.getSession();
}
