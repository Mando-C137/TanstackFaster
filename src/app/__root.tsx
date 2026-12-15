import {
  ClientOnly,
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useParams,
  useRouter,
} from "@tanstack/react-router";
import { Analytics } from "@vercel/analytics/react";
import { MenuIcon } from "lucide-react";
import { Suspense, lazy, useEffect, useState } from "react";
import { Toaster } from "sonner";
import appCss from "./globals.css?url";
import { WelcomeToast } from "./-welcome-toast";
import { AuthServer } from "./-auth";
import type { MouseEvent } from "react";
import type { QueryClient } from "@tanstack/react-query";
import { SearchDropdownComponent } from "@/components/search-dropdown";
import { Cart } from "@/components/cart";
import { Link } from "@/components/ui/link";
import { getURL } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const LazyReactQueryDevtools = lazy(() =>
  import("@tanstack/react-query-devtools/production").then((m) => ({
    default: m.ReactQueryDevtools,
  })),
);

const LazyTanStackRouterDevtools = lazy(() =>
  import("@tanstack/react-router-devtools").then((m) => ({
    default: m.TanStackRouterDevtoolsInProd,
  })),
);

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => {
      const url = getURL();
      return {
        meta: [
          { charSet: "utf-8" },
          {
            name: "viewport",
            content: "width=device-width, initial-scale=1",
          },
          {
            title: "TanStackFaster",
          },
          {
            name: "description",
            content: `A performant site built with TanstackStart`,
          },
          { property: "og:title", content: "TanStackFaster" },
          {
            property: "og:description",
            content: `A performant site built with TanstackStart`,
          },
          {
            property: "og:url",
            content: `${url}`,
          },
          {
            property: "og:image:url",
            content: `${url}/opengraph-image.png`,
          },
        ],
        links: [
          {
            rel: "stylesheet",
            href: appCss,
          },
          {
            rel: "icon",
            href: "/favicon.ico",
          },
        ],
      };
    },
    component: () => (
      <div className="pt-[85px] sm:pt-[70px]">
        <Outlet />
      </div>
    ),
    shellComponent: ({ children }) => <RootLayout>{children}</RootLayout>,
  },
);

function RootLayout({ children }: React.PropsWithChildren) {
  const params = useParams({ strict: false });
  const subcategoryKey =
    typeof params.subcategory === "string" ? params.subcategory : "root";
  const [showDevtools, setShowDevtools] = useState(false);

  return (
    <html lang="en" className="h-full">
      <head>
        <HeadContent />
        {/* <script
      crossOrigin="anonymous"
      src="//unpkg.com/react-scan/dist/auto.global.js"
      ></script> */}
      </head>
      <body
        className={`flex flex-col overflow-x-hidden overflow-y-auto antialiased`}
      >
        <div>
          <header className="border-accent2 bg-background fixed top-0 z-10 flex h-[90px] w-[100vw] flex-grow items-center justify-between border-b-2 p-2 pt-2 pb-[4px] sm:h-[70px] sm:flex-row sm:gap-4 sm:p-4 sm:pt-0 sm:pb-[4px]">
            <div className="flex grow flex-col">
              <div className="absolute top-2 right-2 flex justify-end pt-2 font-sans text-sm hover:underline sm:relative sm:top-0 sm:right-0">
                <Suspense
                  fallback={
                    <button className="flex flex-row items-center gap-1">
                      <div className="h-[20px]" />
                      <svg viewBox="0 0 10 6" className="h-[6px] w-[10px]">
                        <polygon points="0,0 5,6 10,0"></polygon>
                      </svg>
                    </button>
                  }
                >
                  <AuthServer />
                </Suspense>
              </div>
              <div className="flex w-full flex-col items-start justify-center sm:w-auto sm:flex-row sm:items-center sm:gap-2">
                <NextToTanstack />
                <div className="flex w-full flex-row items-center justify-between gap-4">
                  <div className="mx-0 flex-grow sm:mx-auto sm:flex-grow-0">
                    <SearchDropdownComponent key={subcategoryKey} />
                  </div>
                  <div className="flex flex-row justify-between space-x-4">
                    <div className="relative">
                      <Link
                        preload={"intent"}
                        to="/order"
                        className="text-accent1 text-lg hover:underline"
                      >
                        ORDER
                      </Link>
                      <Suspense>
                        <Cart />
                      </Suspense>
                    </div>
                    <Link
                      preload={"intent"}
                      to="/order-history"
                      className="text-accent1 hidden text-lg hover:underline md:block"
                    >
                      ORDER HISTORY
                    </Link>
                    <Link
                      preload={"intent"}
                      to="/order-history"
                      aria-label="Order History"
                      className="text-accent1 block text-lg hover:underline md:hidden"
                    >
                      <MenuIcon />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </header>
          {children}
        </div>
        <footer className="bg-background fixed bottom-0 flex h-12 w-screen flex-col items-center justify-between space-y-2 border-t border-gray-400 px-4 font-sans text-[11px] sm:h-6 sm:flex-row sm:space-y-0">
          <div className="flex flex-wrap justify-center space-x-2 pt-2 sm:justify-start">
            <span className="hover:bg-accent2 hover:underline">Home</span>
            <span>|</span>
            <span className="hover:bg-accent2 hover:underline">FAQ</span>
            <span>|</span>
            <span className="hover:bg-accent2 hover:underline">Returns</span>
            <span>|</span>
            <span className="hover:bg-accent2 hover:underline">Careers</span>
            <span>|</span>
            <span className="hover:bg-accent2 hover:underline">Contact</span>
          </div>
          <div className="text-center sm:text-right">
            By using this website, you agree to check out the{" "}
            <a
              href="https://github.com/ethanniser/NextFaster"
              className="text-accent1 font-bold hover:underline"
              target="_blank"
            >
              Source Code
            </a>
          </div>
        </footer>
        {/* does putting this in suspense do anything? */}
        <Suspense fallback={null}>
          <Toaster closeButton />
          <WelcomeToast />
        </Suspense>
        <Analytics />
        <Button
          onClick={() => setShowDevtools((v) => !v)}
          className="fixed bottom-20 left-2 z-50 px-2 py-1 text-xs shadow sm:bottom-17"
        >
          {showDevtools ? "Hide Devtools" : "Show Devtools"}
        </Button>
        {showDevtools && (
          <ClientOnly>
            <Suspense fallback={null}>
              <LazyReactQueryDevtools buttonPosition="bottom-left" />
              <LazyTanStackRouterDevtools position="bottom-right" />
            </Suspense>
          </ClientOnly>
        )}
        <Scripts />
      </body>
    </html>
  );
}

function NextToTanstack() {
  const router = useRouter();
  const [isFlipped, setIsFlipped] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsFlipped(false);
      setHasMounted(true);
    }, 700);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHovering || !hasMounted) {
      return;
    }

    const interval = setInterval(() => {
      setIsFlipped((prev) => !prev);
    }, 1_500);

    return () => clearInterval(interval);
  }, [hasMounted, isHovering]);

  const handleMouseEnter = () => {
    setIsHovering(true);
    setIsFlipped(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setIsFlipped(false);
  };

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isFlipped) {
      return;
    }

    e.preventDefault();
    router.navigate({ to: "/" });
  };

  return (
    <a
      href={isFlipped ? "https://next-faster.vercel.app" : "/"}
      target={isFlipped ? "_blank" : undefined}
      rel={isFlipped ? "noopener noreferrer" : undefined}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="text-accent1 flex items-center text-4xl font-bold"
    >
      <div className="logo-cube-container">
        <div className={`logo-cube ${isFlipped ? "is-flipped" : ""}`}>
          {/* Front face: TanstackFaster (default) */}
          <span className="logo-face logo-face-front">TanstackFaster</span>
          {/* Bottom face: NextFaster (shown on hover) */}
          <span className="logo-face logo-face-bottom">NextFaster</span>
        </div>
      </div>
    </a>
  );
}
