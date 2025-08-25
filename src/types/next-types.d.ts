// Custom type definitions to fix TypeScript errors with Next.js

// Override the PageProps interface for our specific use case
declare namespace NextJS {
  interface PageProps {
    params: {
      id: string;
      [key: string]: string;
    };
    searchParams?: Record<string, string | string[]>;
  }
}

// Augment the Next.js module
declare module 'next' {
  export interface PageProps extends NextJS.PageProps {}
}
