import { Compass } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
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
          <Button asChild>
            <Link href="/">Back to home</Link>
          </Button>
        }
      />
    </Container>
  );
}
