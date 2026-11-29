import superjson from "superjson";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { aiErrorResponse } from "../../helpers/aiJson";
import { interviewCore } from "../../helpers/interviewCore";
import { schema, type OutputType } from "./finish_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const interview = await interviewCore.finish(user.id, input.interviewId);
    return apiResponse.ok({ interview } satisfies OutputType);
  } catch (e) {
    return aiErrorResponse(e) ?? apiResponse.fromError(e);
  }
}
