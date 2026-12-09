"use client";
import {
  createContext,
  useContext,
  useMemo,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";
const Context = createContext<{
  route: string;
  navigate: (route: string) => void;
}>({ route: "/create", navigate: () => {} });
export function NavigationProvider({
  route,
  navigate,
  children,
}: {
  route: string;
  navigate: (route: string) => void;
  children: ReactNode;
}) {
  return (
    <Context.Provider value={{ route, navigate }}>{children}</Context.Provider>
  );
}
export function useRouter() {
  const { navigate } = useContext(Context);
  return useMemo(() => ({ push: navigate, replace: navigate }), [navigate]);
}
export function usePathname() {
  return useContext(Context).route.split("?")[0];
}
export function useParams<T>() {
  const path = usePathname();
  return { courseId: path.split("/")[2] ?? "" } as T;
}
export function useSearchParams() {
  return new URLSearchParams(useContext(Context).route.split("?")[1] ?? "");
}
export default function Link({
  href,
  children,
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { navigate } = useContext(Context);
  return (
    <a
      {...props}
      href={"/preview#" + href}
      onClick={(event) => {
        onClick?.(event);
        if (
          !event.defaultPrevented &&
          event.button === 0 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          event.preventDefault();
          navigate(href);
        }
      }}
    >
      {children}
    </a>
  );
}
