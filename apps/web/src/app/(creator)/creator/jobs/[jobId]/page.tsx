import { notFound } from "next/navigation";
import { z } from "zod";

import { creatorJobDetailResponseSchema } from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { surfacePath } from "@/lib/surface";

import { CreatorPageHeader } from "../../../_components/CreatorPageHeader";
import { CollabDetail } from "../_components/CollabDetail";

type CollabDetailPageProps = { params: Promise<{ jobId: string }> };

export default async function CollabDetailPage({ params }: CollabDetailPageProps) {
  const { jobId } = await params;
  const id = z.uuid().safeParse(jobId);
  if (!id.success) notFound();

  const result = await apiFetch(`/creator/jobs/${id.data}`, {
    schema: creatorJobDetailResponseSchema,
  });
  if (!result.ok) notFound();

  return (
    <div data-testid="collab-detail">
      <CreatorPageHeader title="Collab Detail" backHref={await surfacePath("/creator/jobs")} />
      <CollabDetail job={result.data.job} uploadsEnabled={result.data.uploadsEnabled} />
    </div>
  );
}
