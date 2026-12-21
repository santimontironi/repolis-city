import HeroTower from "@/components/ui/HeroTower";

// Ciudad de noche al pie del hero: crece al cargar y unas pocas zonas calientes se iluminan. Se desvanece en los bordes.
export default function HeroSkyline() {
  return (
    <div aria-hidden="true" className="relative">
      <div className="flex h-40 items-end justify-center gap-1 px-2 mask-x-from-80% mask-x-to-100% md:h-60 md:gap-1.5">
        <HeroTower height={22} heat="none" delay={0} />
        <HeroTower height={38} heat="none" delay={30} />
        <HeroTower height={30} heat="none" delay={60} />
        <HeroTower height={55} heat="none" delay={90} />
        <HeroTower height={42} heat="none" delay={120} />
        <HeroTower height={68} heat="mid" delay={150} />
        <HeroTower height={35} heat="none" delay={180} />
        <HeroTower height={48} heat="none" delay={210} />
        <HeroTower height={26} heat="none" delay={240} />
        <HeroTower height={74} heat="high" delay={270} />
        <HeroTower height={44} heat="none" delay={300} />
        <HeroTower height={58} heat="low" delay={330} />
        <HeroTower height={32} heat="none" delay={360} />
        <HeroTower height={85} heat="none" delay={390} />
        <HeroTower height={50} heat="mid" delay={420} />
        <HeroTower height={64} heat="none" delay={450} />
        <HeroTower height={40} heat="none" delay={480} />
        <HeroTower height={92} heat="high" delay={510} />
        <HeroTower height={46} heat="none" delay={540} />
        <HeroTower height={60} heat="none" delay={570} />
        <HeroTower height={34} heat="none" delay={600} />
        <HeroTower height={70} heat="none" delay={630} />
        <HeroTower height={52} heat="mid" delay={660} />
        <HeroTower height={28} heat="none" delay={690} />
        <HeroTower height={62} heat="none" delay={720} />
        <HeroTower height={38} heat="none" delay={750} />
        <HeroTower height={78} heat="high" delay={780} />
        <HeroTower height={45} heat="none" delay={810} />
        <HeroTower height={30} heat="low" delay={840} />
        <HeroTower height={20} heat="none" delay={870} />
      </div>
      {/* Piso de la ciudad. */}
      <div className="h-px bg-line-strong" />
    </div>
  );
}
