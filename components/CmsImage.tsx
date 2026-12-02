"use client";

import Image, { type ImageProps } from "next/image";

/** CMS/media images should skip the optimizer: Next 16 blocks private IPs, and remote hosts can 400. */
export default function CmsImage(props: ImageProps) {
  return <Image {...props} unoptimized />;
}
