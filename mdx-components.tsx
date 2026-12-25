import type { AnchorHTMLAttributes } from "react";
import type { MDXComponents } from "mdx/types";
import Callout from "@/components/callout";
import ScreenshotTabs from "@/components/screenshot-tabs";
import WalkthroughVideo from "@/components/walkthrough-video";

function MdxLink({ href = "", ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href.startsWith("http")) {
    return <a href={href} target="_blank" rel="noopener noreferrer" {...props} />;
  }
  return <a href={href} {...props} />;
}

const components: MDXComponents = {
  a: MdxLink,
  Callout,
  ScreenshotTabs,
  WalkthroughVideo,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
