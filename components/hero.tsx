'use client';

import { useEffect } from 'react';
import ScrollExpandMedia from '@/components/ui/scroll-expansion-hero';

export default function Hero() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <ScrollExpandMedia
      mediaType="video"
      mediaSrc="/hero-video.mp4"
      posterSrc="/hero-bg.png"
      bgImageSrc="/hero-bg.jpg"
      title="Autonomous News Network"
      scrollToExpand="Scroll to explore"
      textBlend
    />
  );
}
