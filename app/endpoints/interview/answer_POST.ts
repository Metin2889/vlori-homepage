import superjson from "superjson";
import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { interviewCore } from "../../helpers/interviewCore";
import { schema, type OutputType } from "./answer_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const interview = await interviewCore.answer(user.id, input.interviewId, input.index, input.answer);
    return apiResponse.ok({ interview } satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}
