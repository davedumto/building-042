import { handleSave } from "@/lib/inquiry-api";
import { apiDeps } from "@/lib/inquiry-server";

export const POST = (request: Request) => handleSave(request, apiDeps());
