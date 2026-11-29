import { apiResponse, ApiError } from "../../helpers/apiResponse";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { aiErrorResponse } from "../../helpers/aiJson";
import { interviewCore } from "../../helpers/interviewCore";
import type { OutputType } from "./start_POST.schema";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    if (user.accountType !== "consultant") throw new ApiError("Das KI-Interview ist für SAP-Beraterinnen und -Berater gedacht.", 403);
    const interview = await interviewCore.start(user.id);
    return apiResponse.ok({ interview } satisfies OutputType);
  } catch (e) {
    return aiErrorResponse(e) ?? apiResponse.fromError(e);
  }
}
