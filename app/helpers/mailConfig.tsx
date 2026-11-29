// Sender for platform emails. Leave null until a sending domain (e.g. mail.vlori.com)
// is verified in Floot's Email tab — then set e.g. "vlori <benachrichtigung@mail.vlori.com>".
// While null, search-agent alerts are delivered in-app only.
export const mailConfig: { from: string | null; appUrl: string } = {
  from: null,
  appUrl: "https://vlori.com",
};