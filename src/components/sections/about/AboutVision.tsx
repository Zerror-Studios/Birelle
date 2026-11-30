"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ImageSkeleton } from "@/components/ui/skeleton";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const IMG = "/images/aboutpage/vision";

const moodboard = [
  { src: `${IMG}/1.webp`, alt: "Model with long hair in a painted halter top on sunlit white palace steps" },
  { src: `${IMG}/2.webp`, alt: "Model in sunglasses and a painted orange and blue vest beside a stone balustrade" },
  { src: `${IMG}/3.webp`, alt: "Model in a painted turquoise tee leaning against a carved wooden door" },
  { src: `${IMG}/4.webp`, alt: "The BIRELLE cast gathered in front of a white palace's arched windows" },
  { src: `${IMG}/5.webp`, alt: "The cast in printed trousers and painted vests on a staircase lined with framed paintings" },
  { src: `${IMG}/6.webp`, alt: "Two models laughing in a painted oversized tee and a black sleeveless hoodie" },
  { src: `${IMG}/7.webp`, alt: "Smiling model in a black BIRELLE tee by a gilded frame" },
  { src: `${IMG}/8.webp`, alt: "Three models in painted vests and a white tank lifting dumbbells in a gym" },
];

const AboutVision = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // Tiles unmask upward in reading order as the grid enters
      gsap.fromTo(
        ".about-vision__tile",
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.2,
          ease: "power3.inOut",
          stagger: 0.08,
          scrollTrigger: { trigger: ".about-vision__grid", start: "top 80%" },
        },
      );
      gsap.from(".about-vision__tile img", {
        scale: 1.25,
        duration: 1.6,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: ".about-vision__grid", start: "top 80%" },
      });

      gsap.from(".about-vision__copy > *", {
        y: 24,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".about-vision__copy", start: "top 90%" },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="about-vision" className="about-vision bg-white py-section">
      <div className="container">
        <ul className="about-vision__grid mx-auto grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-2.5">
          {moodboard.map((image) => (
            <li key={image.src} className="about-vision__tile group aspect-square overflow-hidden bg-neutral-100">
              <ImageSkeleton className="relative size-full">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </ImageSkeleton>
            </li>
          ))}
        </ul>

        <div className="about-vision__copy mx-auto mt-stack max-w-[36rem] text-center text-ink md:mt-16">
          <h2 className="secondary-font text-sm font-semibold">Sohail — The Creative Vision Behind BIRELLE</h2>
          <p className="mt-5 text-sm  ">
            BIRELLE is my exploration of art, colour and self-expression through clothing. Every piece begins with an
            idea and evolves through experimentation, creating something unexpected yet personal. For me, the journey
            is just as important as the final piece.
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutVision;
