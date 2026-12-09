import { useEffect } from "react";

import Hero from "../sections/Hero";
import About from "../sections/About";
import Education from "../sections/Education";
import Timeline from "../sections/Timeline";
import WorkLinks from "../sections/WorkLinks";
import Skills from "../sections/Skills";
import Contact from "../sections/Contact";
import Dither from "../components/Dither";

export default function Home() {
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  }, []);

  return (
    <main className="home-page">
      <div className="home-dither">
        <Dither
          waveColor="#bcbcbc"
          backgroundColor="#120f17"
          ditherMode="bayer"
          colorNum={4}
          pixelSize={2}
          waveSpeed={0.05}
          waveFrequency={3}
          waveAmplitude={0.3}
          mouseRadius={0.3}
          mouseEffect="erase"
          palette={[]}
          scale={1}
          contrast={1}
          brightness={0}
          mouseStrength={1}
          trail={0.5}
          enableMouseInteraction
          clickRipple
          intro
          disableAnimation={false}
        />
      </div>
      <Hero />

      <About />

      <Education />

      <Timeline />

      <WorkLinks />

      <Skills />


      <Contact />
    </main>
  );
}
