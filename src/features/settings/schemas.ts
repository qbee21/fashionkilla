import { z } from "zod";

export const privacySettingsSchema = z.object({
  isPrivate: z.enum(["true", "false"]),
  allowMessagesFrom: z.enum(["everyone", "followers", "nobody"]),
});

export const notificationSettingsSchema = z.object({
  notifyLikes: z.enum(["on", "off"]),
  notifyComments: z.enum(["on", "off"]),
  notifyFollows: z.enum(["on", "off"]),
  notifyMessages: z.enum(["on", "off"]),
  notifySystem: z.enum(["on", "off"]),
});
