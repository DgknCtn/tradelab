import type * as Sentry from "@sentry/nextjs";

type DataCollection = NonNullable<NonNullable<Parameters<typeof Sentry.init>[0]>["dataCollection"]>;

/**
 * KVKK: Sentry'ye kişisel veri gitmesin. E-posta adresleri DB sorgu parametrelerinde,
 * magic link token'ları URL'de, oturum bilgisi çerezlerde bulunur.
 */
export const sentryDataCollection: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  databaseQueryData: false,
  stackFrameVariables: false,
};
