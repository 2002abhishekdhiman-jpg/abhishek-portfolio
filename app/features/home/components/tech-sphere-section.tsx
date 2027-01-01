import { Container } from "@/components/ui/container";
import { TechSphere } from "@/features/home/components/tech-sphere";

export function TechSphereSection() {
  return (
    <section
      aria-label="Tech stack"
      className="relative overflow-hidden border-b border-border py-14 lg:py-20"
    >
      <Container className="flex flex-col gap-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="type-label text-accent">Tech stack</p>
          <h2 className="type-section-title text-foreground">Tools I build with</h2>
          <p className="type-small max-w-md text-muted-foreground">
            Drag, scroll or use the arrow keys to turn the sphere.
          </p>
        </div>
        <div className="relative mx-auto h-[360px] w-full max-w-md sm:h-[440px] sm:max-w-2xl lg:h-[500px] lg:max-w-4xl">
          <TechSphere />
        </div>
      </Container>
    </section>
  );
}
