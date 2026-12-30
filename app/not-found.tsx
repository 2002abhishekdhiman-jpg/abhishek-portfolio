import { Compass } from "lucide-react";
import { Container } from "@/components/ui/container";
import { GlossySliderButton } from "@/components/ui/glossy-slider-button";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <Container className="flex flex-1 items-center justify-center py-24">
      <EmptyState
        className="w-full max-w-lg"
        icon={Compass}
        title="Page not found"
        description="The page you are looking for does not exist or may have moved."
        action={
          <GlossySliderButton href="/" variant="primary">
            Back to home
          </GlossySliderButton>
        }
      />
    </Container>
  );
}
