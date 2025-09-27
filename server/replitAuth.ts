import type { Express } from "express";
import type { Request, Response, NextFunction } from 'express';

/**
 * In a local development environment, this function does nothing,
 * as Replit-specific headers and variables are not available.
 */
export async function setupAuth(app: Express): Promise<void> {
  console.log("Bypassing Replit auth for local development.");
  // We don't need to set up any special middleware locally.
  return;
}

/**
 * This is a "pass-through" middleware for local development.
 * It simulates a logged-in user and allows the request to continue
 * without checking for Replit headers.
 */
export function isAuthenticated(req: any, res: Response, next: NextFunction) {
  // Create a fake user object for local testing if it doesn't exist.
  // This prevents errors in downstream routes that expect req.user.
  if (!req.user) {
    req.user = {
      id: 'local-dev-user',
      name: 'Local Developer',
      claims: { sub: 'local-dev-user-id' } // Use a consistent ID for testing
    };
  }
  
  // Immediately call next() to allow the request to proceed.
  return next();
}
