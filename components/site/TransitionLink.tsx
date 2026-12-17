"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { useRouteTransition } from "@/components/site/RouteTransitionProvider";

export function TransitionLink({
  href,
  onClick,
  ...rest
}: ComponentProps<typeof Link>) {
  const { navigateTo } = useRouteTransition();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;

    if (
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank"
    ) {
      return;
    }

    const hrefStr = typeof href === "string" ? href : href.pathname ?? "";
    if (!hrefStr.startsWith("/")) return;

    e.preventDefault();
    navigateTo(hrefStr);
  }

  return <Link href={href} onClick={handleClick} {...rest} />;
}
