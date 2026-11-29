import { apiResponse } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { interviewCore } from "../../helpers/interviewCore";
import type { OutputType } from "./state_GET.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    return apiResponse.ok((await interviewCore.state(user.id)) satisfies OutputType);
  } catch (e) {
    return apiResponse.fromError(e);
  }
}
