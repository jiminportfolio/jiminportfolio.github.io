import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Text } from "@/components/ui/Typography";

export default function NotFound() {
  return (
    <PageHeader title="Not found">
      <Text>
        <Link href="/work">Back to work</Link>
      </Text>
    </PageHeader>
  );
}
