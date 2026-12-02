"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/routing";
import { AnimatePresence, motion } from "framer-motion";
import { CarouselListCreateAPIView } from "@/useAPI/fetchData";
import { mediaUrl } from "@/lib/config";
import CmsImage from "@/components/CmsImage";

interface CarouselImage {
  image: string;
}

interface CarouselData {
  id: number;
  image: CarouselImage[];
  title: string;
  sub_title: string;
}

const MainBanner: React.FC = () => {
  const [carouselData, setCarouselData] = useState<CarouselData[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    CarouselListCreateAPIView()
      .then((data) => setCarouselData(data as CarouselData[]))
      .catch((error) => console.error("Error fetching carousel data:", error));
  }, []);

  useEffect(() => {
    if (carouselData[0]?.image?.length > 1) {
      const id = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % carouselData[0].image.length);
      }, 6500);
      return () => clearInterval(id);
    }
  }, [carouselData]);

  const slide = carouselData[0];
  const currentImage = mediaUrl(slide?.image?.[currentImageIndex]?.image);
  const headline = (slide?.title || "Premium stone cladding crafted to last")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const support =
    slide?.sub_title ||
    "Natural stone, gabions, and façade craftsmanship for residential and commercial projects across South Africa and beyond.";

  return (
    <section className="relative w-full min-h-[min(92vh,900px)] sm:min-h-[92vh] overflow-hidden bg-brand-black pt-[4.5rem] md:pt-[7.25rem]">
      <AnimatePresence mode="wait">
        {currentImage && (
          <motion.div
            key={currentImage}
            initial={{ opacity: 0.4, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1 }}
            className="absolute inset-0"
          >
            <CmsImage
              src={currentImage}
              alt={slide?.title || "Family Cladding project"}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 bg-hero-veil" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_20%,rgba(201,162,39,0.22),transparent_34%)]" />

      <div className="relative z-10 container-custom min-h-[calc(min(92vh,900px)-4.5rem)] sm:min-h-[calc(92vh-6rem)] flex items-end pb-12 sm:pb-16 md:items-center md:pb-24">
        <div className="max-w-3xl w-full">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="gold-rule mb-5 sm:mb-6"
          />
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="eyebrow text-brand-gold-light"
          >
            Family Cladding
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-3 font-display text-[2rem] leading-[1.1] sm:text-5xl md:text-6xl text-white tracking-tight sm:leading-[1.08]"
          >
            {headline}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-4 sm:mt-5 text-sm sm:text-base md:text-lg text-white/75 max-w-xl"
          >
            {support}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-7 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3"
          >
            <Link href="/contact" className="btn-accent min-h-[48px] w-full sm:w-auto justify-center">
              Request a quote
            </Link>
            <Link href="/projects" className="btn-secondary min-h-[48px] w-full sm:w-auto justify-center">
              View projects
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default MainBanner;
