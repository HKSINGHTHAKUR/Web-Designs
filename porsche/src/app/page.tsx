import { ExperienceProvider } from "@/components/ExperienceProvider";
import { CustomCursor } from "@/components/CustomCursor";
import { Ignition } from "@/components/Ignition";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import ChapterAwakening from "@/components/ChapterAwakening";
import { ChapterAnatomy } from "@/components/ChapterAnatomy";
import ChapterAero from "@/components/ChapterAero";
import ChapterCockpit from "@/components/ChapterCockpit";
import ChapterTrack from "@/components/ChapterTrack";
import DriveModes from "@/components/DriveModes";
import Models from "@/components/Models";
import Configurator from "@/components/Configurator";
import Motorsport from "@/components/Motorsport";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <ExperienceProvider>
      <CustomCursor />
      <Ignition />
      <Nav />
      <main id="main">
        <Hero />
        <ChapterAwakening />
        <ChapterAnatomy />
        <ChapterAero />
        <ChapterCockpit />
        <ChapterTrack />
        <DriveModes />
        <Models />
        <Configurator />
        <Motorsport />
      </main>
      <Footer />
    </ExperienceProvider>
  );
}
