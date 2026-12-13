import 'express-session';

declare module 'express-session' {
  interface SessionData {
    adminId?: string;
  }
}

declare global {
  namespace Express {
    interface Request {
      admin?: {
        id: string;
        username: string;
        displayName: string;
        email: string;
      };
    }
  }
}

export {};
