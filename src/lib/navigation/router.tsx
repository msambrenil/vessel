import React, { useMemo } from "react";
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useParams as useRouterParams,
  useSearchParams as useRouterSearchParams,
  type LinkProps as RouterLinkProps,
} from "react-router";

export interface AppRouter {
  push: (href: string) => void;
  replace: (href: string) => void;
  back: () => void;
  forward: () => void;
  refresh: () => void;
  prefetch: (href: string) => void;
}

export function useRouter(): AppRouter {
  const navigate = useNavigate();

  return useMemo(
    () => ({
      push: (href: string) => {
        navigate(href);
      },
      replace: (href: string) => {
        navigate(href, { replace: true });
      },
      back: () => {
        navigate(-1);
      },
      forward: () => {
        navigate(1);
      },
      refresh: () => {
        if (typeof window !== "undefined") {
          window.location.reload();
        }
      },
      prefetch: () => {
        // No-op en SPA Vite (las rutas lazy se precargan bajo demanda)
      },
    }),
    [navigate]
  );
}

export function usePathname(): string {
  const location = useLocation();
  return location.pathname;
}

export function useParams<
  T extends Record<string, string | undefined> = Record<string, string | undefined>,
>(): T {
  return useRouterParams() as T;
}

export function useSearchParams(): URLSearchParams {
  const [searchParams] = useRouterSearchParams();
  return searchParams;
}

export interface AppLinkProps extends Omit<RouterLinkProps, "to" | "prefetch"> {
  href?: string;
  to?: RouterLinkProps["to"];
  prefetch?: boolean | RouterLinkProps["prefetch"];
}

export const Link = React.forwardRef<HTMLAnchorElement, AppLinkProps>(
  function Link({ href, to, prefetch, ...props }, ref) {
    const resolvedPrefetch =
      prefetch === true ? "intent" : prefetch === false ? "none" : prefetch;
    return (
      <RouterLink
        ref={ref}
        to={to ?? href ?? "/"}
        prefetch={resolvedPrefetch}
        {...props}
      />
    );
  }
);

export default Link;
