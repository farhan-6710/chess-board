const NO_ANSWER_MESSAGE = "Can't reach the server. Check your connection and try again.";
const GENERAL_MESSAGE = "Something went wrong. Please try again.";

// The server answers errors with { error: "message" }, written for people to read
export function getErrorMessage(error) {
  if (!error?.response) return NO_ANSWER_MESSAGE;
  const message = error.response.data?.error;
  return typeof message === "string" ? message : GENERAL_MESSAGE;
}
