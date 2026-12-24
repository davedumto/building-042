import { handleUnsubscribe } from "@/lib/inquiry-api";
import { apiDeps } from "@/lib/inquiry-server";

export const POST = (request: Request) => handleUnsubscribe(request, apiDeps());
