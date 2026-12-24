import { handleSubmit } from "@/lib/inquiry-api";
import { apiDeps } from "@/lib/inquiry-server";

// Long enough for the emails that are sent after the reply.
export const maxDuration = 60;

export const POST = (request: Request) => handleSubmit(request, apiDeps());
